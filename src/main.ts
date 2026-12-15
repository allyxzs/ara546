// ARA 546 Casa Sustentável — agente de domínio local e privado (Node, só stdlib).
import { readFileSync } from "node:fs";
import {
  analisar, contaAgua, contaLuz, dinheiro, economiaAparelho, estimarVazamento,
  lerLeituras, num, type Bandeira,
} from "./casa.ts";
import { dadosDemo, imprimirDemo } from "./demo.ts";
import { graficoSVG } from "./grafico.ts";
import { servir } from "./servidor.ts";

const ajuda = `ARA 546 Casa Sustentável — energia, água e consumo, 100% local

Uso:
  ara546 demo                              demo determinística (leituras de exemplo)
  ara546 analisar <leituras.csv> [bandeira]  médias, contas e dicas dos seus meses
  ara546 luz <kWh> [bandeira]              conta de luz estimada (verde|amarela|vermelha1|vermelha2)
  ara546 agua <m³>                         conta de água por faixas + esgoto
  ara546 vazamento <litros/hora>           perda e custo de um vazamento
  ara546 aparelho <W-antes> <W-depois> <h/dia>  economia da troca de aparelho
  ara546 grafico                           gráfico SVG (exemplo) no stdout
  ara546 serve                             medidor web em http://127.0.0.1:5460
  ara546 --version | --help

Tarifas são premissas de referência editáveis em src/casa.ts — confira sua fatura.`;

function numero(txt: string | undefined, nome: string): number {
  const v = Number((txt ?? "").replace(",", "."));
  if (!Number.isFinite(v)) throw new Error(`${nome} inválido: "${txt}"`);
  return v;
}

const [comando, ...args] = process.argv.slice(2);
try {
  switch (comando) {
    case undefined:
    case "--help":
    case "-h":
      console.log(ajuda);
      break;
    case "--version":
    case "-v":
      console.log("ara546 1.0.0");
      break;
    case "demo":
      imprimirDemo();
      break;
    case "serve":
      servir();
      break;
    case "grafico":
      process.stdout.write(graficoSVG(dadosDemo().leituras));
      break;
    case "analisar": {
      if (!args[0]) throw new Error("uso: ara546 analisar <leituras.csv> [bandeira]");
      const leituras = lerLeituras(readFileSync(args[0], "utf8"));
      const r = analisar(leituras, (args[1] as Bandeira) ?? "verde");
      console.log(`${r.meses} meses: ${r.kwhTotal} kWh (${num(r.kwhMedioMes, 1)}/mês), ${num(r.aguaTotalM3, 1)} m³ (${num(r.aguaMediaMes, 1)}/mês)`);
      console.log(`Conta média estimada: luz ${dinheiro(r.contaLuzMedia)}, água ${dinheiro(r.contaAguaMedia)}`);
      console.log(`Pegada estimada: ${num(r.co2TotalKg, 1)} kg de CO2 no período`);
      for (const dica of r.dicas) console.log(`  - ${dica}`);
      break;
    }
    case "luz": {
      const c = contaLuz(numero(args[0], "kWh"), (args[1] as Bandeira) ?? "verde");
      console.log(`${c.kwh} kWh (bandeira ${c.bandeira}, faturado ${c.kwhFaturado} kWh): energia ${dinheiro(c.energia)} + bandeira ${dinheiro(c.adicionalBandeira)} + impostos ${dinheiro(c.impostos)} = ${dinheiro(c.total)} (${dinheiro(c.precoMedioKwh)}/kWh médio)`);
      break;
    }
    case "agua": {
      const c = contaAgua(numero(args[0], "m³"));
      console.log(`${num(c.m3, 1)} m³: ${c.detalheFaixas.map((f) => `${f.faixa} ${dinheiro(f.valor)}`).join(" + ")} + esgoto ${dinheiro(c.esgoto)} + fixa ${dinheiro(c.fixa)} = ${dinheiro(c.total)}`);
      break;
    }
    case "vazamento": {
      const v = estimarVazamento(numero(args[0], "litros/hora"));
      console.log(`${v.litrosDia} L/dia, ${num(v.m3Mes, 2)} m³/mês, +${dinheiro(v.custoMes)}/mês — ${v.gravidade}`);
      break;
    }
    case "aparelho": {
      const e = economiaAparelho(numero(args[0], "W antes"), numero(args[1], "W depois"), numero(args[2], "h/dia"));
      console.log(`${num(e.kwhMesAntes, 1)} → ${num(e.kwhMesDepois, 2)} kWh/mês, economia de ${dinheiro(e.economiaMes)}/mês e ${num(e.co2EvitadoKgMes, 2)} kg de CO2/mês`);
      break;
    }
    default:
      throw new Error(`comando desconhecido "${comando}" (veja --help)`);
  }
} catch (e) {
  console.error("erro:", e instanceof Error ? e.message : e);
  process.exit(1);
}
