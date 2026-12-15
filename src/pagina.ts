// Medidor de luz/água com ponteiros: dois mostradores redondos de parede,
// dígitos de rolete e controles que chamam a API local. Sem CDN.
export const paginaHTML = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 546 · Casa Sustentável — medidor</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#12211d;color:#eaf4f0;
font-family:ui-monospace,Menlo,Consolas,monospace;padding:22px}
.quadro{max-width:900px;margin:0 auto;background:linear-gradient(180deg,#1d332c,#16261f);
border:2px solid #2e4a40;border-radius:18px;padding:26px 30px 30px;
box-shadow:inset 0 2px 0 #3a5c4f,0 18px 40px #0008}
h1{font-size:15px;letter-spacing:.35em;color:#ffd166;margin:0 0 4px;text-align:center}
.sub{text-align:center;color:#8fb8ad;font-size:12px;margin-bottom:20px}
.medidores{display:flex;gap:30px;justify-content:center;flex-wrap:wrap}
.medidor{text-align:center}
.disco{background:radial-gradient(circle at 50% 42%,#f4efe2,#ddd3ba 78%);
border:8px solid #0c1714;border-radius:50%;width:250px;height:250px;margin:0 auto;
box-shadow:0 10px 24px #0009,inset 0 0 30px #0003;position:relative}
.disco svg{width:100%;height:100%}
.rolete{display:flex;gap:2px;justify-content:center;margin-top:12px}
.digito{background:#0c1714;color:#f4efe2;border-radius:4px;width:24px;height:34px;
font-size:22px;line-height:34px;text-align:center;box-shadow:inset 0 -10px 12px #000}
.digito.dec{color:#e4572e}
.rotulo{font-size:11px;letter-spacing:.25em;color:#8fb8ad;margin-top:8px}
.controles{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:16px;margin:24px 0}
label{font-size:12px;color:#8fb8ad;display:block}label b{color:#ffd166;font-size:15px}
input[type=range]{width:100%;accent-color:#ffd166}
select{background:#0c1714;color:#eaf4f0;border:1px solid #2e4a40;border-radius:6px;padding:6px;width:100%}
.leitura{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
.caixa{background:#0c1714;border:1px solid #2e4a40;border-radius:12px;padding:12px}
.caixa .v{font-size:22px;color:#ffd166}.caixa .k{font-size:11px;color:#8fb8ad;letter-spacing:.15em}
table{width:100%;border-collapse:collapse;margin-top:18px;font-size:13px}
td,th{padding:7px 8px;border-bottom:1px solid #23403a;text-align:right}
th{color:#8fb8ad;font-weight:400}td:first-child,th:first-child{text-align:left}
.nota{color:#6f968a;font-size:12px;margin-top:16px;line-height:1.5}
</style></head><body>
<div class="quadro">
<h1>ARA 546 · CASA SUSTENTÁVEL</h1>
<div class="sub">medidor local — leituras de exemplo, tarifas de referência editáveis, nada sai da máquina</div>
<div class="medidores">
 <div class="medidor"><div class="disco">
  <svg viewBox="0 0 250 250"><g id="marcasLuz" font-size="15" font-family="monospace"
    fill="#3a3428" text-anchor="middle"></g>
   <line id="ponteiroLuz" x1="125" y1="125" x2="125" y2="38" stroke="#c73e1d" stroke-width="5" stroke-linecap="round"/>
   <circle cx="125" cy="125" r="11" fill="#3a3428"/>
   <text x="125" y="185" font-size="14" font-family="monospace" fill="#3a3428" text-anchor="middle">kWh / mês</text>
  </svg></div>
  <div class="rolete" id="roleteLuz"></div><div class="rotulo">ENERGIA</div></div>
 <div class="medidor"><div class="disco">
  <svg viewBox="0 0 250 250"><g id="marcasAgua" font-size="15" font-family="monospace"
    fill="#3a3428" text-anchor="middle"></g>
   <line id="ponteiroAgua" x1="125" y1="125" x2="125" y2="38" stroke="#1d6fc7" stroke-width="5" stroke-linecap="round"/>
   <circle cx="125" cy="125" r="11" fill="#3a3428"/>
   <text x="125" y="185" font-size="14" font-family="monospace" fill="#3a3428" text-anchor="middle">m³ / mês</text>
  </svg></div>
  <div class="rolete" id="roleteAgua"></div><div class="rotulo">ÁGUA</div></div>
</div>
<div class="controles">
 <label>Energia no mês <b id="kTxt">276 kWh</b>
  <input type="range" id="kwh" min="0" max="600" value="276"></label>
 <label>Água no mês <b id="aTxt">13,1 m³</b>
  <input type="range" id="agua" min="0" max="40" step="0.1" value="13.1"></label>
 <label>Bandeira tarifária
  <select id="bandeira"><option value="verde">verde</option>
  <option value="amarela" selected>amarela</option>
  <option value="vermelha1">vermelha 1</option>
  <option value="vermelha2">vermelha 2</option></select></label>
 <label>Vazamento (tudo fechado) <b id="zTxt">2 L/h</b>
  <input type="range" id="vazao" min="0" max="30" step="0.5" value="2"></label>
</div>
<div class="leitura">
 <div class="caixa"><div class="k">CONTA DE LUZ ESTIMADA</div><div class="v" id="contaLuz">—</div></div>
 <div class="caixa"><div class="k">CONTA DE ÁGUA ESTIMADA</div><div class="v" id="contaAgua">—</div></div>
 <div class="caixa"><div class="k">PEGADA DO MÊS</div><div class="v" id="co2">—</div></div>
 <div class="caixa"><div class="k">VAZAMENTO CUSTARIA</div><div class="v" id="vazCusto">—</div></div>
</div>
<table><thead><tr><th>Mês (exemplo)</th><th>kWh</th><th>Água m³</th></tr></thead>
<tbody id="meses"></tbody></table>
<p class="nota" id="nota"></p>
</div>
<script>
const $=id=>document.getElementById(id);
const fmt=(v,c=2)=>v.toFixed(c).replace('.',',');
const din=v=>'R$ '+fmt(v);
function marcas(id,maximo,passo){
 const g=$(id);
 for(let v=0;v<=maximo;v+=passo){
  const a=Math.PI*(0.75+1.5*v/maximo);
  const t=document.createElementNS('http://www.w3.org/2000/svg','text');
  t.setAttribute('x',125+88*Math.cos(a));t.setAttribute('y',125+88*Math.sin(a)+5);
  t.textContent=v;g.appendChild(t);}}
marcas('marcasLuz',600,100);marcas('marcasAgua',40,10);
function ponteiro(id,valor,maximo){
 const ang=-135+270*Math.min(valor,maximo)/maximo;
 $(id).setAttribute('transform','rotate('+ang+' 125 125)');}
function rolete(id,valor,inteiros){
 const inteiro=String(Math.floor(valor)).padStart(inteiros,'0');
 const dec=Math.floor((valor%1)*10);
 $(id).innerHTML=[...inteiro].map(d=>'<div class="digito">'+d+'</div>').join('')
  +'<div class="digito dec">'+dec+'</div>';}
async function atualizar(){
 const kwh=+$('kwh').value,agua=+$('agua').value,vazao=+$('vazao').value;
 $('kTxt').textContent=kwh+' kWh';$('aTxt').textContent=fmt(agua,1)+' m³';
 $('zTxt').textContent=fmt(vazao,1)+' L/h';
 ponteiro('ponteiroLuz',kwh,600);ponteiro('ponteiroAgua',agua,40);
 rolete('roleteLuz',kwh,5);rolete('roleteAgua',agua,4);
 const r=await fetch('/api/contas',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({kwh,agua_m3:agua,bandeira:$('bandeira').value,vazao_lh:vazao})});
 const j=await r.json();if(!r.ok)return;
 $('contaLuz').textContent=din(j.luz.total);
 $('contaAgua').textContent=din(j.agua.total);
 $('co2').textContent=fmt(j.co2_kg_mes,1)+' kg CO₂';
 $('vazCusto').textContent=din(j.vazamento.custoMes)+'/mês';
}
async function iniciar(){
 const j=await (await fetch('/api/demo')).json();
 $('meses').innerHTML=j.leituras.map(l=>'<tr><td>'+l.mes+'</td><td>'+l.kwh
  +'</td><td>'+fmt(l.aguaM3,1)+'</td></tr>').join('');
 $('nota').textContent='Exemplo de '+j.resumo.meses+' meses: média de '
  +fmt(j.resumo.kwhMedioMes,1)+' kWh/mês e '+fmt(j.resumo.aguaMediaMes,1)
  +' m³/mês. Tarifas, bandeiras e fatores de CO₂ são premissas de referência '
  +'documentadas no README — confira sua fatura antes de decidir.';
 atualizar();
}
for(const id of ['kwh','agua','bandeira','vazao'])$(id).addEventListener('input',atualizar);
iniciar();
</script></body></html>
`;
