import assert from "node:assert/strict";
import test from "node:test";
import {
  analisar, contaAgua, contaLuz, economiaAparelho, estimarVazamento, lerLeituras,
} from "../src/casa.ts";
import { dadosDemo } from "../src/demo.ts";
import { graficoSVG } from "../src/grafico.ts";

const perto = (obtido: number, esperado: number, tol = 1e-9) =>
  assert.ok(Math.abs(obtido - esperado) <= tol, `${obtido} != ${esperado}`);

test("demo: totais e médias conferem", () => {
  const d = dadosDemo();
  assert.equal(d.resumo.meses, 6);
  assert.equal(d.resumo.kwhTotal, 1460);
  perto(d.resumo.aguaTotalM3, 74.4, 1e-9);
  perto(d.resumo.kwhMedioMes, 1460 / 6);
  assert.equal(d.resumo.mesMaiorKwh.mes, "2026-11");
  perto(d.resumo.co2TotalKg, 1460 * 0.09 + 74.4 * 0.35);
});

test("conta de luz: bandeira, mínimo e impostos por dentro", () => {
  const c = contaLuz(276, "amarela");
  perto(c.energia, 276 * 0.65);
  perto(c.adicionalBandeira, 276 * 0.01885);
  perto(c.total, (276 * 0.65 + 276 * 0.01885) / 0.75);
  const minimo = contaLuz(10, "verde");
  assert.equal(minimo.kwhFaturado, 30);
  perto(minimo.total, (30 * 0.65) / 0.75);
  assert.throws(() => contaLuz(-1));
  assert.throws(() => contaLuz(100, "roxa" as never));
});

test("conta de água: faixas progressivas e esgoto", () => {
  const c = contaAgua(13.1);
  // 10 m³ a 3,50 + 3,1 m³ a 5,50
  perto(c.agua, 10 * 3.5 + 3.1 * 5.5);
  perto(c.esgoto, c.agua * 0.8);
  perto(c.total, c.agua * 1.8 + 12);
  assert.equal(c.detalheFaixas.length, 2);
  perto(contaAgua(0).total, 12);
  const alta = contaAgua(45);
  assert.equal(alta.detalheFaixas.length, 4);
  perto(alta.agua, 10 * 3.5 + 10 * 5.5 + 10 * 8 + 15 * 11);
  assert.throws(() => contaAgua(-2));
});

test("vazamento e troca de aparelho", () => {
  const v = estimarVazamento(2);
  assert.equal(v.litrosDia, 48);
  perto(v.m3Mes, 1.44);
  assert.match(v.gravidade, /moderado/);
  assert.match(estimarVazamento(0).gravidade, /sem vazamento/);
  const e = economiaAparelho(60, 9, 5);
  perto(e.kwhMesAntes, 9);
  perto(e.kwhMesDepois, 1.35);
  assert.ok(e.economiaMes > 0);
  assert.throws(() => economiaAparelho(60, 9, 25));
});

test("leitura de CSV e erros", () => {
  const l = lerLeituras("mes,kwh,agua_m3\n2026-02,100,8\n2026-01,90,7.5\n");
  assert.equal(l[0].mes, "2026-01"); // ordena por mês
  assert.throws(() => lerLeituras("a,b,c\n2026-01,1,1\n"));
  assert.throws(() => lerLeituras("mes,kwh,agua_m3\njan,1,1\n"));
  assert.throws(() => lerLeituras("mes,kwh,agua_m3\n2026-01,-5,1\n"));
  assert.throws(() => analisar([]));
});

test("gráfico determinístico", () => {
  const d = dadosDemo();
  assert.equal(graficoSVG(d.leituras), graficoSVG(d.leituras));
  assert.match(graficoSVG(d.leituras), /<svg/);
});
