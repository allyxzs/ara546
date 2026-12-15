import { readFileSync } from "node:fs";
import { analisar, contaAgua, contaLuz, dinheiro, economiaAparelho, estimarVazamento, lerLeituras, num } from "./casa.ts";

export function leiturasExemplo() {
  const url = new URL("../exemplo/leituras.csv", import.meta.url);
  return lerLeituras(readFileSync(url, "utf8"));
}

export function dadosDemo() {
  const leituras = leiturasExemplo();
  return {
    leituras,
    resumo: analisar(leituras, "amarela"),
    luzUltimoMes: contaLuz(leituras[leituras.length - 1].kwh, "amarela"),
    aguaUltimoMes: contaAgua(leituras[leituras.length - 1].aguaM3),
    vazamento: estimarVazamento(2),
    trocaLampadas: economiaAparelho(60, 9, 5),
  };
}

export function imprimirDemo(): void {
  const d = dadosDemo();
  const r = d.resumo;
  console.log("ARA 546 Casa Sustentável — demo determinística (leituras de exemplo, offline)");
  for (const l of d.leituras) {
    console.log(`  ${l.mes}: ${l.kwh} kWh, ${num(l.aguaM3, 1)} m³ de água`);
  }
  console.log(`Total em ${r.meses} meses: ${r.kwhTotal} kWh, ${num(r.aguaTotalM3, 1)} m³`);
  console.log(`Médias: ${num(r.kwhMedioMes, 1)} kWh/mês, ${num(r.aguaMediaMes, 1)} m³/mês`);
  console.log(`Conta média estimada: luz ${dinheiro(r.contaLuzMedia)} (bandeira amarela), água ${dinheiro(r.contaAguaMedia)}`);
  console.log(`Maior mês de energia: ${r.mesMaiorKwh.mes} com ${r.mesMaiorKwh.kwh} kWh`);
  console.log(`Pegada estimada do período: ${num(r.co2TotalKg, 1)} kg de CO2 (fatores médios, ver README)`);
  const luz = d.luzUltimoMes;
  console.log(`\nÚltimo mês detalhado — luz ${luz.kwh} kWh (amarela): energia ${dinheiro(luz.energia)} + bandeira ${dinheiro(luz.adicionalBandeira)} + impostos ${dinheiro(luz.impostos)} = ${dinheiro(luz.total)}`);
  const agua = d.aguaUltimoMes;
  console.log(`Água ${num(agua.m3, 1)} m³: ${agua.detalheFaixas.map((f) => `${f.faixa} ${dinheiro(f.valor)}`).join(" + ")} + esgoto ${dinheiro(agua.esgoto)} + fixa ${dinheiro(agua.fixa)} = ${dinheiro(agua.total)}`);
  console.log(`\nVazamento de 2 L/h: ${d.vazamento.litrosDia} L/dia, ${num(d.vazamento.m3Mes, 2)} m³/mês, +${dinheiro(d.vazamento.custoMes)}/mês (${d.vazamento.gravidade})`);
  const t = d.trocaLampadas;
  console.log(`Trocar lâmpada 60 W → 9 W por 5 h/dia: ${num(t.kwhMesAntes, 1)} → ${num(t.kwhMesDepois, 2)} kWh/mês, economia de ${dinheiro(t.economiaMes)}/mês`);
  console.log("\nDicas a partir dos dados:");
  for (const dica of r.dicas) console.log(`  - ${dica}`);
}
