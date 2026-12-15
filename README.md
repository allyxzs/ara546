# ARA 546 · Casa Sustentável

![Demo do medidor](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo do ARA 546">

**Energia, água e consumo da casa — medidos e calculados na sua máquina, sem nuvem.**

Agente de domínio local e privado da família ARA: registro mensal de kWh e m³, contas de luz e água estimadas com as regras de verdade (bandeiras tarifárias, custo de disponibilidade, faixas progressivas, esgoto), detecção de vazamento e economia de troca de aparelho. Sem integração com concessionária nem dados ao vivo: as tarifas são premissas de referência editáveis — confira a sua fatura.

![Print do medidor](assets/print.png)

## O que faz

- **Leituras mensais (CSV)** — médias, maior mês, variação do último mês, conta média estimada e dicas por regra a partir dos seus dados.
- **Conta de luz** — tarifa base, adicional de bandeira (verde/amarela/vermelha 1/vermelha 2), custo de disponibilidade mínimo de 30 kWh e impostos "por dentro" simplificados.
- **Conta de água** — faixas progressivas (1–10, 11–20, 21–30 e acima de 30 m³), esgoto como 80% da água e tarifa fixa, com o detalhe faixa a faixa.
- **Vazamento** — informe a vazão com tudo fechado (L/h) e veja litros/dia, m³/mês e o custo mensal do desperdício.
- **Troca de aparelho** — watts antes/depois e horas por dia viram kWh/mês, economia mensal e CO₂ evitado.
- **Pegada estimada** — fatores médios documentados (0,09 kg CO₂/kWh da rede, 0,35 kg CO₂/m³ de água+esgoto): ordem de grandeza para comparar meses, não medição oficial.
- **Medidor web** — dois mostradores redondos com ponteiros (luz e água), roletes de dígitos e controles que recalculam pela API local.

## Exemplo real (demo determinística)

Com as leituras de [`exemplo/leituras.csv`](exemplo/leituras.csv) (2026-07 a 2026-12):

```text
Total em 6 meses: 1460 kWh, 74,4 m³
Médias: 243,3 kWh/mês, 12,4 m³/mês
Conta média estimada: luz R$ 217,00 (bandeira amarela), água R$ 98,76
Último mês — luz 276 kWh (amarela): energia R$ 179,40 + bandeira R$ 5,20
  + impostos R$ 61,53 = R$ 246,14
Água 13,1 m³: 1–10 m³ R$ 35,00 + 11–20 m³ R$ 17,05 + esgoto R$ 41,64
  + fixa R$ 12,00 = R$ 105,69
Vazamento de 2 L/h: 48 L/dia, 1,44 m³/mês, +R$ 9,07/mês
Lâmpada 60 W → 9 W por 5 h/dia: economia de R$ 6,63/mês
Pegada estimada do período: 157,4 kg de CO2
```

![Energia e água por mês](assets/grafico.svg)

O gráfico acima é gerado pelo próprio agente (`./bin/ara546 grafico`), byte a byte determinístico.

## Como rodar

Requer Node 22.18+ (TypeScript com type stripping nativo, zero dependências, sem build).

```sh
./bin/ara546 demo                                   # demo offline com o exemplo
./bin/ara546 analisar exemplo/leituras.csv amarela  # seus meses (edite o CSV)
./bin/ara546 luz 276 amarela                        # conta de luz estimada
./bin/ara546 agua 13.1                              # conta de água por faixas
./bin/ara546 vazamento 2                            # 2 L/h com tudo fechado
./bin/ara546 aparelho 60 9 5                        # troca de lâmpada, 5 h/dia
./bin/ara546 grafico > assets/grafico.svg           # regenera o gráfico
./bin/ara546 serve                                  # medidor em http://127.0.0.1:5460
```

Formato das leituras:

```csv
mes,kwh,agua_m3
2026-07,212,11.2
2026-08,198,10.6
```

As premissas (tarifa do kWh, bandeiras, faixas de água, esgoto, fatores de CO₂) ficam comentadas no topo de `src/casa.ts` — ajuste para a sua concessionária e cidade.

## Interface web e API

`serve` sobe só em `127.0.0.1:5460` (localhost):

- `GET /` — medidores de luz e água com ponteiros, roletes e controles
- `GET /api/health` — `{"ok":true,"agente":"ara546",...}`
- `GET /api/demo` — leituras, resumo e contas do exemplo em JSON
- `POST /api/contas` — `{"kwh":276,"agua_m3":13.1,"bandeira":"amarela","vazao_lh":2}`

## Testes

```sh
make test    # node --test (contas, faixas, vazamento, CSV, servidor)
make check   # testes + gráfico byte a byte + demo
```

## Privacidade e limites

100% local: nenhum dado sai da máquina, sem contas, sem telemetria, sem rede externa. As contas são estimativas com premissas simplificadas (impostos resumidos, tarifas de exemplo) — a fatura da concessionária manda. A pegada de CO₂ usa fatores médios e serve para comparar períodos, não como inventário oficial.

## Licença

MIT — veja [LICENSE](LICENSE). Copyright (c) 2026 allyxzs.
