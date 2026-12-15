import { createServer, type Server } from "node:http";
import { CO2_KG_POR_KWH, CO2_KG_POR_M3, contaAgua, contaLuz, estimarVazamento, type Bandeira } from "./casa.ts";
import { dadosDemo } from "./demo.ts";
import { paginaHTML } from "./pagina.ts";

function json(res: import("node:http").ServerResponse, status: number, valor: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(valor));
}

export function criarServidor(): Server {
  return createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    if (req.method === "GET" && url.pathname === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(paginaHTML);
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/health") {
      json(res, 200, { ok: true, agente: "ara546", nome: "Casa Sustentável" });
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/demo") {
      json(res, 200, dadosDemo());
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/contas") {
      let corpo = "";
      req.on("data", (parte) => { corpo += parte; if (corpo.length > 1_000_000) req.destroy(); });
      req.on("end", () => {
        try {
          const p = JSON.parse(corpo) as {
            kwh: number; agua_m3: number; bandeira?: Bandeira; vazao_lh?: number;
          };
          const luz = contaLuz(Number(p.kwh), p.bandeira ?? "verde");
          const agua = contaAgua(Number(p.agua_m3));
          json(res, 200, {
            luz, agua,
            co2_kg_mes: luz.kwh * CO2_KG_POR_KWH + agua.m3 * CO2_KG_POR_M3,
            vazamento: estimarVazamento(Number(p.vazao_lh ?? 0)),
          });
        } catch (e) {
          json(res, 400, { erro: e instanceof Error ? e.message : "pedido inválido" });
        }
      });
      return;
    }
    json(res, 404, { erro: "rota não encontrada" });
  });
}

export function servir(): void {
  const servidor = criarServidor();
  servidor.listen(5460, "127.0.0.1", () => {
    console.log("ARA 546 Casa Sustentável em http://127.0.0.1:5460 (só localhost, Ctrl+C para sair)");
  });
}
