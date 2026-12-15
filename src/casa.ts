// ARA 546 Casa Sustentável — núcleo local: contas de luz (bandeiras) e água
// (faixas progressivas), pegada estimada e detecção simples de vazamento.
// Só stdlib do Node, sem rede. Tarifas são premissas editáveis de exemplo:
// confira a fatura da sua concessionária.

export interface Leitura {
  mes: string; // AAAA-MM
  kwh: number;
  aguaM3: number;
}

export type Bandeira = "verde" | "amarela" | "vermelha1" | "vermelha2";

// Adicional por kWh das bandeiras tarifárias (ordem de grandeza ANEEL,
// valores de referência editáveis — não é consulta ao vivo).
export const BANDEIRAS: Record<Bandeira, number> = {
  verde: 0,
  amarela: 0.01885,
  vermelha1: 0.04463,
  vermelha2: 0.07877,
};

// Tarifa base de exemplo (TUSD+TE somadas) e impostos "por dentro" simplificados.
export const TARIFA_KWH = 0.65;
export const IMPOSTO_LUZ = 0.25; // fração sobre o total (simplificação)
export const CUSTO_DISPONIBILIDADE_KWH = 30; // mínimo bifásico de exemplo

export interface ContaLuz {
  kwh: number;
  kwhFaturado: number;
  bandeira: Bandeira;
  energia: number;
  adicionalBandeira: number;
  impostos: number;
  total: number;
  precoMedioKwh: number;
}

export function contaLuz(kwh: number, bandeira: Bandeira = "verde"): ContaLuz {
  if (!Number.isFinite(kwh) || kwh < 0) throw new Error("kWh deve ser >= 0");
  if (!(bandeira in BANDEIRAS)) throw new Error(`bandeira desconhecida: ${bandeira}`);
  const faturado = Math.max(kwh, CUSTO_DISPONIBILIDADE_KWH);
  const energia = faturado * TARIFA_KWH;
  const adicional = faturado * BANDEIRAS[bandeira];
  const subtotal = energia + adicional;
  const total = subtotal / (1 - IMPOSTO_LUZ);
  return {
    kwh, kwhFaturado: faturado, bandeira, energia,
    adicionalBandeira: adicional, impostos: total - subtotal, total,
    precoMedioKwh: kwh > 0 ? total / kwh : 0,
  };
}

// Faixas progressivas de água de exemplo (R$/m³) + esgoto como % da água.
export const FAIXAS_AGUA: Array<{ ateM3: number; precoM3: number }> = [
  { ateM3: 10, precoM3: 3.5 },
  { ateM3: 20, precoM3: 5.5 },
  { ateM3: 30, precoM3: 8.0 },
  { ateM3: Infinity, precoM3: 11.0 },
];
export const ESGOTO_FRACAO = 0.8;
export const TARIFA_FIXA_AGUA = 12.0;

export interface ContaAgua {
  m3: number;
  agua: number;
  esgoto: number;
  fixa: number;
  total: number;
  detalheFaixas: Array<{ faixa: string; m3: number; valor: number }>;
}

export function contaAgua(m3: number): ContaAgua {
  if (!Number.isFinite(m3) || m3 < 0) throw new Error("m³ deve ser >= 0");
  let restante = m3;
  let anterior = 0;
  let agua = 0;
  const detalhe: ContaAgua["detalheFaixas"] = [];
  for (const faixa of FAIXAS_AGUA) {
    if (restante <= 0) break;
    const largura = faixa.ateM3 - anterior;
    const nesta = Math.min(restante, largura);
    const valor = nesta * faixa.precoM3;
    agua += valor;
    detalhe.push({
      faixa: faixa.ateM3 === Infinity ? `acima de ${anterior} m³` : `${anterior + 1}–${faixa.ateM3} m³`,
      m3: nesta, valor,
    });
    restante -= nesta;
    anterior = faixa.ateM3;
  }
  const esgoto = agua * ESGOTO_FRACAO;
  return { m3, agua, esgoto, fixa: TARIFA_FIXA_AGUA, total: agua + esgoto + TARIFA_FIXA_AGUA, detalheFaixas: detalhe };
}

// Fator médio de emissão da rede elétrica brasileira: ordem de grandeza de
// 0,09 kg CO2/kWh (varia com o ano e a hidrologia — é estimativa, não medição).
export const CO2_KG_POR_KWH = 0.09;
// Água tratada + esgoto: ordem de grandeza de 0,35 kg CO2/m³.
export const CO2_KG_POR_M3 = 0.35;

export function lerLeituras(csv: string): Leitura[] {
  const linhas = csv.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
  if (linhas.length < 2) throw new Error("CSV precisa de cabeçalho e ao menos uma leitura");
  const cab = linhas[0].split(",").map((s) => s.trim().toLowerCase());
  if (cab.join(",") !== "mes,kwh,agua_m3") {
    throw new Error("cabeçalho esperado: mes,kwh,agua_m3");
  }
  const leituras: Leitura[] = linhas.slice(1).map((linha, i) => {
    const [mes, kwhTxt, aguaTxt] = linha.split(",").map((s) => s.trim());
    if (!/^\d{4}-\d{2}$/.test(mes)) throw new Error(`linha ${i + 2}: mês inválido "${mes}" (use AAAA-MM)`);
    const kwh = Number(kwhTxt.replace(",", "."));
    const aguaM3 = Number(aguaTxt.replace(",", "."));
    if (!Number.isFinite(kwh) || kwh < 0 || !Number.isFinite(aguaM3) || aguaM3 < 0) {
      throw new Error(`linha ${i + 2}: kWh/água inválidos`);
    }
    return { mes, kwh, aguaM3 };
  });
  leituras.sort((a, b) => a.mes.localeCompare(b.mes));
  return leituras;
}

export interface ResumoCasa {
  meses: number;
  kwhTotal: number;
  aguaTotalM3: number;
  kwhMedioMes: number;
  aguaMediaMes: number;
  contaLuzMedia: number;
  contaAguaMedia: number;
  co2TotalKg: number;
  mesMaiorKwh: Leitura;
  variacaoUltimoMesPct: number | null;
  dicas: string[];
}

export function analisar(leituras: Leitura[], bandeira: Bandeira = "verde"): ResumoCasa {
  if (leituras.length === 0) throw new Error("sem leituras");
  const kwhTotal = leituras.reduce((s, l) => s + l.kwh, 0);
  const aguaTotal = leituras.reduce((s, l) => s + l.aguaM3, 0);
  const luzMedia = leituras.reduce((s, l) => s + contaLuz(l.kwh, bandeira).total, 0) / leituras.length;
  const aguaMedia = leituras.reduce((s, l) => s + contaAgua(l.aguaM3).total, 0) / leituras.length;
  const maior = leituras.reduce((a, b) => (b.kwh > a.kwh ? b : a));
  let variacao: number | null = null;
  if (leituras.length >= 2) {
    const ant = leituras[leituras.length - 2].kwh;
    variacao = ant > 0 ? ((leituras[leituras.length - 1].kwh - ant) / ant) * 100 : null;
  }
  const dicas: string[] = [];
  const kwhMedio = kwhTotal / leituras.length;
  const aguaMediaMes = aguaTotal / leituras.length;
  if (kwhMedio > 250) dicas.push("Consumo elétrico acima de 250 kWh/mês: chuveiro, ar-condicionado e geladeira antiga costumam dominar — meça um por vez.");
  if (aguaMediaMes > 15) dicas.push("Água acima de 15 m³/mês: verifique vazamentos (teste do hidrômetro parado) e descargas com vazamento silencioso.");
  if (variacao !== null && variacao > 20) dicas.push(`Último mês subiu ${variacao.toFixed(0)}% em kWh: compare com o mesmo mês do ano anterior antes de concluir que é desperdício.`);
  if (dicas.length === 0) dicas.push("Consumo dentro das faixas de referência usadas aqui; mantenha o registro mensal para enxergar desvios cedo.");
  return {
    meses: leituras.length, kwhTotal, aguaTotalM3: aguaTotal,
    kwhMedioMes: kwhMedio, aguaMediaMes,
    contaLuzMedia: luzMedia, contaAguaMedia: aguaMedia,
    co2TotalKg: kwhTotal * CO2_KG_POR_KWH + aguaTotal * CO2_KG_POR_M3,
    mesMaiorKwh: maior, variacaoUltimoMesPct: variacao, dicas,
  };
}

// Teste de vazamento: com tudo fechado, se o hidrômetro anda, há vazamento.
// vazaoLh = litros por hora observados; projeta perda mensal e custo.
export function estimarVazamento(litrosPorHora: number): {
  litrosDia: number; m3Mes: number; custoMes: number; gravidade: string;
} {
  if (!Number.isFinite(litrosPorHora) || litrosPorHora < 0) throw new Error("vazão deve ser >= 0");
  const litrosDia = litrosPorHora * 24;
  const m3Mes = (litrosDia * 30) / 1000;
  const custoMes = contaAgua(m3Mes).total - contaAgua(0).total;
  const gravidade = litrosPorHora === 0 ? "sem vazamento detectado"
    : litrosPorHora < 1 ? "gotejamento leve"
    : litrosPorHora < 10 ? "vazamento moderado"
    : "vazamento grave — feche o registro e chame um encanador";
  return { litrosDia, m3Mes, custoMes, gravidade };
}

// Economia de trocar um aparelho: watts antigos/novos, horas/dia.
export function economiaAparelho(wattsAntes: number, wattsDepois: number, horasDia: number): {
  kwhMesAntes: number; kwhMesDepois: number; economiaMes: number; co2EvitadoKgMes: number;
} {
  if (wattsAntes < 0 || wattsDepois < 0 || horasDia < 0 || horasDia > 24) {
    throw new Error("watts >= 0 e horas/dia entre 0 e 24");
  }
  const antes = (wattsAntes / 1000) * horasDia * 30;
  const depois = (wattsDepois / 1000) * horasDia * 30;
  // Economia marginal: cada kWh evitado vale tarifa/(1-imposto), sem o custo
  // de disponibilidade (que continua existindo na conta da casa).
  return {
    kwhMesAntes: antes, kwhMesDepois: depois,
    economiaMes: ((antes - depois) * TARIFA_KWH) / (1 - IMPOSTO_LUZ),
    co2EvitadoKgMes: (antes - depois) * CO2_KG_POR_KWH,
  };
}

export function dinheiro(v: number): string {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
export function num(v: number, casas = 2): string {
  return v.toFixed(casas).replace(".", ",");
}
