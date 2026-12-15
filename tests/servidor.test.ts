import assert from "node:assert/strict";
import test from "node:test";
import { criarServidor } from "../src/servidor.ts";

test("servidor: health, página, demo e contas", async () => {
  const servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco === "object");
  const base = `http://127.0.0.1:${endereco.port}`;
  try {
    const health = await (await fetch(`${base}/api/health`)).json() as { ok: boolean };
    assert.equal(health.ok, true);

    const pagina = await (await fetch(`${base}/`)).text();
    assert.match(pagina, /CASA SUSTENTÁVEL/);
    assert.match(pagina, /ponteiroLuz/);

    const demo = await (await fetch(`${base}/api/demo`)).json() as {
      resumo: { kwhTotal: number };
    };
    assert.equal(demo.resumo.kwhTotal, 1460);

    const contas = await (await fetch(`${base}/api/contas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kwh: 276, agua_m3: 13.1, bandeira: "amarela", vazao_lh: 2 }),
    })).json() as { luz: { total: number }; agua: { total: number } };
    assert.ok(Math.abs(contas.luz.total - (276 * 0.66885) / 0.75) < 1e-9);
    assert.ok(Math.abs(contas.agua.total - (52.05 * 1.8 + 12)) < 1e-9);

    const invalida = await fetch(`${base}/api/contas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kwh: -5, agua_m3: 10 }),
    });
    assert.equal(invalida.status, 400);
  } finally {
    servidor.close();
  }
});
