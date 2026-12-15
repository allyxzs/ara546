import { num, type Leitura } from "./casa.ts";

// Gráfico SVG determinístico: barras de kWh/mês e linha de água (m³).
export function graficoSVG(leituras: Leitura[]): string {
  const largura = 820, altura = 360, margemE = 60, topo = 54, margemB = 46;
  const areaW = largura - margemE - 50;
  const areaH = altura - topo - margemB;
  const maxKwh = Math.max(...leituras.map((l) => l.kwh)) * 1.15;
  const maxAgua = Math.max(...leituras.map((l) => l.aguaM3)) * 1.15;
  const passo = areaW / leituras.length;
  const largBarra = passo * 0.52;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}">\n`;
  s += `<rect width="100%" height="100%" fill="#0e1a17"/>\n`;
  s += `<text x="${margemE}" y="32" font-family="monospace" font-size="19" fill="#ffd166">ARA 546 · energia (kWh, barras) e água (m³, linha) por mês</text>\n`;
  for (let i = 0; i <= 4; i++) {
    const y = topo + areaH - (areaH * i) / 4;
    s += `<line x1="${margemE}" y1="${y.toFixed(1)}" x2="${margemE + areaW}" y2="${y.toFixed(1)}" stroke="#23403a"/>\n`;
    s += `<text x="${margemE - 8}" y="${(y + 4).toFixed(1)}" font-family="monospace" font-size="12" fill="#8fb8ad" text-anchor="end">${num((maxKwh * i) / 4, 0)}</text>\n`;
  }
  const pontos: string[] = [];
  leituras.forEach((l, i) => {
    const h = (areaH * l.kwh) / maxKwh;
    const x = margemE + passo * i + (passo - largBarra) / 2;
    const y = topo + areaH - h;
    s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${largBarra.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="#ffd166"/>\n`;
    s += `<text x="${(x + largBarra / 2).toFixed(1)}" y="${(y - 8).toFixed(1)}" font-family="monospace" font-size="13" fill="#eaf4f0" text-anchor="middle">${l.kwh}</text>\n`;
    s += `<text x="${(x + largBarra / 2).toFixed(1)}" y="${topo + areaH + 22}" font-family="monospace" font-size="12" fill="#8fb8ad" text-anchor="middle">${l.mes.slice(5)}</text>\n`;
    const ya = topo + areaH - (areaH * l.aguaM3) / maxAgua;
    pontos.push(`${(x + largBarra / 2).toFixed(1)},${ya.toFixed(1)}`);
  });
  s += `<polyline points="${pontos.join(" ")}" fill="none" stroke="#4cc9f0" stroke-width="3"/>\n`;
  for (const p of pontos) {
    const [x, y] = p.split(",");
    s += `<circle cx="${x}" cy="${y}" r="4" fill="#4cc9f0"/>\n`;
  }
  s += `</svg>\n`;
  return s;
}
