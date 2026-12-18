import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (name) => readFile(new URL(name, root), "utf8");

test("pagina B3 possui as secoes do painel e arquivos versionados", async () => {
  const html = await read("b3.html");
  for (const section of ["resumo", "forca", "commodities", "bolsas", "analise", "daytrade", "noticias", "corretoras", "contratos"]) assert.match(html, new RegExp(`data-panel="${section}"`));
  assert.match(html, /b3\.css\?v=33/); assert.match(html, /b3\.js\?v=33/);
});

test("resumo mostra agenda do dia, horarios e vencimentos de opcoes", async () => {
  const [{ buildAgenda }, html, client, css, config, preview] = await Promise.all([import("../netlify/functions/b3-agenda.mjs"), read("b3.html"), read("b3.js"), read("b3.css"), read("netlify.toml"), read("scripts/b3-preview.mjs")]);
  const agenda = buildAgenda(new Date("2026-12-18T12:00:00-03:00"));
  assert.equal(agenda.today, "2026-12-18");
  assert.ok(agenda.todayExpirations.some((item) => item.type === "stock-monthly" && item.title.includes("opções sobre ações")));
  assert.ok(agenda.todayExpirations.some((item) => item.type === "ibov-weekly"));
  assert.ok(agenda.nextExpirations.some((item) => item.date === "2027-01-15" && item.type === "stock-monthly"));
  assert.ok(!agenda.nextExpirations.some((item) => ["2026-12-24", "2026-12-31"].includes(item.date)));
  assert.match(html, /id="dayAgendaList"/); assert.match(html, /data-agenda-filter="expiry"/); assert.match(html, /Ver próximas datas de vencimentos/);
  assert.match(client, /renderDayAgenda/); assert.match(client, /Ao que ficar atento/); assert.match(client, /dayAgendaEvents/); assert.match(css, /day-agenda-summary/);
  assert.match(html, /agenda-importance-legend/); assert.match(client, /atenção máxima/); assert.match(css, /day-agenda-item\.high/); assert.match(css, /#fff0f1/);
  assert.match(config, /\/api\/b3-agenda/); assert.match(preview, /b3-agenda\.mjs/);
});

test("WIN e WDO usam automaticamente o contrato vigente", async () => {
  const [{ frontSymbols }, futures, brokers, client, html] = await Promise.all([import("../netlify/functions/_b3-contracts.mjs"), read("netlify/functions/b3-futures.mjs"), read("netlify/functions/b3-brokers.mjs"), read("b3.js"), read("b3.html")]);
  assert.deepEqual({ WIN: frontSymbols(new Date("2026-12-03T12:00:00-03:00")).WIN, WDO: frontSymbols(new Date("2026-12-03T12:00:00-03:00")).WDO }, { WIN: "WINZ26", WDO: "WDOF27" });
  assert.equal(frontSymbols(new Date("2026-12-16T12:00:00-03:00")).WIN, "WINZ26");
  assert.equal(frontSymbols(new Date("2026-12-17T12:00:00-03:00")).WIN, "WING27");
  assert.equal(frontSymbols(new Date("2026-11-30T12:00:00-03:00")).WDO, "WDOZ26");
  assert.equal(frontSymbols(new Date("2026-12-01T12:00:00-03:00")).WDO, "WDOF27");
  assert.equal(frontSymbols(new Date("2027-01-01T12:00:00-03:00")).WDO, "WDOF27");
  assert.equal(frontSymbols(new Date("2027-01-04T12:00:00-03:00")).WDO, "WDOG27");
  assert.match(futures, /frontSymbols/); assert.doesNotMatch(futures, /symbols=WINZ26,WDOZ26/); assert.match(brokers, /\.\/_b3-contracts\.mjs/);
  assert.match(client, /Códigos vigentes/); assert.match(html, /primeiro pregão mensal/); assert.match(html, /quarta-feira mais próxima do dia 15/);
});

test("corretoras mostra doze participantes, pressao atual e historico diario", async () => {
  const [html, client, endpoint, css, config, preview] = await Promise.all([read("b3.html"), read("b3.js"), read("netlify/functions/b3-brokers.mjs"), read("b3.css"), read("netlify.toml"), read("scripts/b3-preview.mjs")]);
  assert.match(html, /data-panel="corretoras"/); assert.match(html, /12 PARTICIPANTES PARA ACOMPANHAR/); assert.match(html, /Limite da fonte pública/); assert.match(html, /data-broker-contract="WIN"/); assert.match(html, /data-broker-contract="WDO"/);
  assert.match(client, /loadBrokers/); assert.match(client, /renderBrokerPressure/); assert.match(client, /renderBrokerHistory/); assert.match(client, /broker-day-row/);
  assert.match(endpoint, /const BROKERS = \[/); assert.match(endpoint, /combinedScore/); assert.match(endpoint, /futures\/historical/); assert.match(endpoint, /não é ranking oficial/); assert.equal((endpoint.match(/name: "/g) || []).length, 12);
  assert.match(css, /broker-live-grid/); assert.match(config, /\/api\/b3-brokers/); assert.match(preview, /b3-brokers\.mjs/);
});

test("tela forca B3 combina peso, impacto e grafico intradiario", async () => {
  const [html, client, strength, config, preview] = await Promise.all([read("b3.html"), read("b3.js"), read("netlify/functions/b3-strength.mjs"), read("netlify.toml"), read("scripts/b3-preview.mjs")]);
  assert.match(html, /data-panel="forca"/); assert.match(html, /id="strengthRanking"/); assert.match(html, /id="contributionChart"/);
  assert.match(client, /renderStrengthChart/); assert.match(client, /renderStrengthInsights/); assert.match(html, /peso × variação do dia/i);
  assert.match(strength, /VALE3\.SA/); assert.match(strength, /BPAC11\.SA/); assert.match(strength, /interval=5m/); assert.match(strength, /weightDate: "2026-11-11"/);
  assert.match(config, /\/api\/b3-strength/); assert.match(preview, /b3-strength\.mjs/);
});

test("ranking de forca ordena colunas e calcula media dos doze papeis", async () => {
  const [html, client] = await Promise.all([read("b3.html"), read("b3.js")]);
  for (const column of ["ticker", "weight", "current", "change", "contribution"]) assert.match(client, new RegExp(`data-strength-column=\\"${column}\\"`));
  assert.match(client, /strengthSort: "weight"/); assert.match(client, /strengthSortDirection: "desc"/); assert.match(client, /renderStrengthAverageChart/);
  assert.match(client, /const valueFor = \(item\) => state\.strengthSort === "ticker" \? item\.ticker : item\[state\.strengthSort\]/); assert.match(client, /button\.dataset\.strengthSort === "impact" \? "contribution"/);
  assert.match(html, /id="strengthAverageChart"/); assert.match(html, /Índice médio dos 12 papéis/); assert.match(html, /Cada ação vale 1\/12/);
  assert.match(html, /id="strengthAverageSummary"/); assert.match(client, /strength-total-row/); assert.match(client, /peso somado/); assert.match(client, /impacto líquido/);
});

test("forca B3 inclui commodities para leitura entre 9h e 10h", async () => {
  const [html, client, premarket, config, preview] = await Promise.all([read("b3.html"), read("b3.js"), read("netlify/functions/b3-premarket.mjs"), read("netlify.toml"), read("scripts/b3-preview.mjs")]);
  assert.match(html, /data-strength-view="commodities"/); assert.match(html, /Commodities · 9h às 10h/); assert.match(html, /id="premarketChart"/); assert.match(html, /id="premarketInsights"/);
  assert.match(client, /loadPremarket/); assert.match(client, /renderPremarketChart/); assert.match(client, /renderPremarketInsights/);
  assert.match(premarket, /BZ=F/); assert.match(premarket, /TIO=F/); assert.match(premarket, /directWeight: 15\.51/); assert.match(premarket, /interval=5m/);
  assert.match(config, /\/api\/b3-premarket/); assert.match(preview, /b3-premarket\.mjs/);
});

test("tela day trade inclui horarios, checklist, risco e fontes oficiais", async () => {
  const [html, client, series] = await Promise.all([read("b3.html"), read("b3.js"), read("netlify/functions/b3-series.mjs")]);
  assert.match(html, /id="tradeTimeline"/); assert.match(html, /id="tradeChecklist"/); assert.match(html, /id="riskResult"/);
  assert.match(html, /Agenda econômica do Banco Central/); assert.match(html, /Horários oficiais da B3/);
  assert.match(client, /renderTradeTimeline/); assert.match(client, /calculateTradeRisk/); assert.match(client, /renderTradeContext/);
  assert.match(client, /Referências após a abertura/); assert.match(client, /Mercados dos EUA/); assert.match(series, /regularMarketOpen/);
});

test("linha do tempo inclui eventos relevantes dos EUA e cenarios para a B3", async () => {
  const [html, client, events, config, preview] = await Promise.all([read("b3.html"), read("b3.js"), read("netlify/functions/b3-us-events.mjs"), read("netlify.toml"), read("scripts/b3-preview.mjs")]);
  assert.match(html, /id="usEventsUpcoming"/); assert.match(html, /Agenda oficial BLS\/EUA/); assert.match(html, /Calendário do Federal Reserve/);
  assert.match(client, /loadUsEvents/); assert.match(client, /Se vier favorável/); assert.match(client, /Se vier desfavorável/); assert.match(client, /importância/);
  assert.match(events, /BLS_ICS/); assert.match(events, /Pedidos de seguro-desemprego/); assert.match(events, /FOMC · decisão de juros/);
  assert.match(events, /PUBLIC_CALENDAR/); assert.match(events, /showmytrades\.com\/api\/public\/calendar\/v1/); assert.match(events, /Crude Oil Inventories/); assert.match(events, /Bond Auction/); assert.match(events, /forecast/);
  assert.match(html, /Calendário ampliado Investing/); assert.match(client, /Consenso/); assert.match(client, /agenda complementar/);
  assert.match(config, /\/api\/b3-us-events/); assert.match(preview, /b3-us-events\.mjs/);
});

test("noticias ampliadas, bolsas consolidadas e niveis tecnicos", async () => {
  const [html, client, news, series] = await Promise.all([read("b3.html"), read("b3.js"), read("netlify/functions/b3-news.mjs"), read("netlify/functions/b3-series.mjs")]);
  assert.match(client, /slice\(0, 9\)/); assert.match(news, /EMBR3/); assert.match(client, /Todas \+ média/); assert.match(client, /Média global/);
  assert.match(html, /id="supportLevels"/); assert.match(series, /resistance1/); assert.match(series, /support2/);
});

test("bolsas permitem escolher periodo e intervalo personalizado", async () => {
  const [html, client, series, css] = await Promise.all([read("b3.html"), read("b3.js"), read("netlify/functions/b3-series.mjs"), read("b3.css")]);
  for (const period of ["1d", "5d", "1mo", "3mo", "6mo", "1y"]) assert.match(html, new RegExp(`data-index-period="${period}"`));
  assert.match(html, /id="indexDateFrom"/); assert.match(html, /id="indexDateTo"/); assert.match(client, /loadIndexPeriod/); assert.match(client, /Cotação.*data\.marketTime/);
  assert.match(series, /const PERIODS/); assert.match(series, /period1=/); assert.match(series, /interval=\$\{encodeURIComponent\(interval\)\}/); assert.match(css, /index-period-toolbar/);
});

test("bolsas usam linhas finas e identificam todos os pregoes no eixo", async () => {
  const [client, css] = await Promise.all([read("b3.js"), read("b3.css")]);
  assert.match(client, /lineWidth: 1\.35/); assert.match(client, /const tickDates = options\.intraday/); assert.match(client, /: dates;/);
  assert.match(client, /class="chart-scroll"/); assert.match(css, /\.chart-scroll/);
});

test("noticias priorizam o dia atual e atualizam a cada cinco minutos", async () => {
  const [html, client, news] = await Promise.all([read("b3.html"), read("b3.js"), read("netlify/functions/b3-news.mjs")]);
  assert.match(news, /when:1d/); assert.match(news, /CORPORATE_QUERY/); assert.match(news, /MARKET_QUERY/); assert.match(news, /todayCount/); assert.match(news, /36 \* 36e5/);
  assert.match(client, /newsTodayCount/); assert.match(client, /automática a cada 5 min/); assert.match(client, /300000/); assert.match(html, /Relevantes de hoje/);
});

test("noticias incluem governo e alertam movimentos rapidos de indice e dolar", async () => {
  const [html, client, news, css] = await Promise.all([read("b3.html"), read("b3.js"), read("netlify/functions/b3-news.mjs"), read("b3.css")]);
  assert.match(html, /id="governmentNews"/); assert.match(html, /GOVERNO E POLÍTICA ECONÔMICA/); assert.match(html, /acelerar índice e dólar/);
  assert.match(news, /POLICY_QUERY/); assert.match(news, /governmentImpact/); assert.match(news, /fastMarketImpact/); assert.match(news, /governmentCount/); assert.match(news, /Congresso/); assert.match(news, /orçamento/);
  assert.match(client, /governmentNews/); assert.match(client, /Pode acelerar índice e dólar/); assert.match(client, /Impacto em \$\{item\.governmentImpact \? "índice e dólar"/);
  assert.match(css, /government-news-section/); assert.match(css, /fast-impact/);
});

test("noticias possuem tabela agrupada por horario sem preencher lacunas", async () => {
  const [html, client, news, css] = await Promise.all([read("b3.html"), read("b3.js"), read("netlify/functions/b3-news.mjs"), read("b3.css")]);
  assert.match(html, /data-news-view="hourly"/); assert.match(html, /id="hourlyNewsTable"/); assert.match(html, /Todas as notícias separadas por horário/); assert.match(html, /não são preenchidos artificialmente/);
  assert.match(news, /hourlyItems/); assert.match(news, /slice\(0, 60\)/); assert.match(client, /renderHourlyNews/); assert.match(client, /hour-news-group/); assert.match(client, /groups\.set/); assert.match(client, /horários com publicação/);
  assert.match(css, /news-view-tabs/); assert.match(css, /hour-news-row/);
});

test("noticias de governo oferecem fonte, coberturas e busca de fala publica", async () => {
  const [html, client, news, css] = await Promise.all([read("b3.html"), read("b3.js"), read("netlify/functions/b3-news.mjs"), read("b3.css")]);
  assert.match(news, /coverageUrl/); assert.match(news, /videoUrl/); assert.match(news, /publicStatement/); assert.match(news, /discurso\|entrevista\|coletiva/); assert.match(news, /youtube\.com\/results/); assert.match(news, /google\.com\/search/);
  assert.match(client, /Ler na fonte/); assert.match(client, /Procurar fala ou vídeo/); assert.match(client, /Outras coberturas/); assert.match(client, /news-follow-links/);
  assert.match(html, /Procurar fala ou vídeo/); assert.match(css, /news-follow-links/);
});

test("noticias cronologicas, alertas intradiarios e influencia externa atualizavel", async () => {
  const [html, client, news, series] = await Promise.all([read("b3.html"), read("b3.js"), read("netlify/functions/b3-news.mjs"), read("netlify/functions/b3-series.mjs")]);
  assert.match(news, /intradayImpact/); assert.match(news, /new Date\(b\.publishedAt\) - new Date\(a\.publishedAt\)/);
  assert.match(client, /Impacto no day trade · em tempo real/); assert.match(client, /renderInfluenceProbability/); assert.match(client, /ensureOverview\(true\)/);
  assert.match(html, /id="tradeUpdatedAt"/); assert.match(html, /id="influenceProbability"/); assert.match(series, /regularMarketPrice/);
});

test("noticias recebem pontuacao de impacto e resumo mostra tendencia de indice e dolar", async () => {
  const [html, client, news] = await Promise.all([read("b3.html"), read("b3.js"), read("netlify/functions/b3-news.mjs")]);
  assert.match(news, /impactScores/); assert.match(news, /dayTradeScore/); assert.match(news, /assetScore/); assert.match(news, /scoreReason/);
  assert.match(client, /Impacto no day trade/); assert.match(client, /renderSummaryTrend/); assert.match(client, /Desde a abertura/);
  assert.match(html, /id="summaryTrend"/); assert.match(html, /TENDÊNCIA DO MOMENTO/); assert.match(html, /Ibovespa e dólar/);
});

test("resumo, analise, day trade e contratos recebem leituras explicativas", async () => {
  const [html, client, css] = await Promise.all([read("b3.html"), read("b3.js"), read("b3.css")]);
  assert.doesNotMatch(client, /<span>Dados públicos<\/span>/);
  assert.match(client, /Força da tendência/); assert.match(client, /strengthScore/); assert.match(css, /trend-strength/);
  assert.match(html, /LEITURA CRUZADA DO DIA/); assert.match(html, /PARA ESTUDAR HOJE/); assert.match(html, /CURIOSIDADES ÚTEIS/); assert.match(client, /analysisInsights/);
  assert.match(client, /Peso estimado da notícia na B3/); assert.match(client, /usEventWeight/); assert.match(css, /event-weight/);
  assert.match(html, /O que significa/); assert.match(html, /O que observar/); assert.match(html, /Leitura geral dos quatro/);
});

test("forca B3 informa horario e day trade avalia o resultado divulgado", async () => {
  const [html, client, css, events] = await Promise.all([read("b3.html"), read("b3.js"), read("b3.css"), read("netlify/functions/b3-us-events.mjs")]);
  assert.match(html, /Última atualização das informações/); assert.match(html, /Automática a cada 60 segundos/); assert.match(css, /strength-update/);
  assert.match(client, /usEventOutcome/); assert.match(client, /expectsNumericResult/); assert.match(client, /Resultado provavelmente/); assert.match(client, /RESULTADO DIVULGADO/); assert.match(client, /RESULTADO AGUARDANDO DADO/); assert.match(client, /Peso do resultado/); assert.match(css, /event-outcome\.pending/);
  assert.match(events, /existing\.actual = extra\.actual/); assert.match(css, /\.trade-event strong\{font-size:13px/);
});

test("forca B3 compara os doze papeis com a abertura do dia", async () => {
  const [html, client, css, strength] = await Promise.all([read("b3.html"), read("b3.js"), read("b3.css"), read("netlify/functions/b3-strength.mjs")]);
  assert.match(html, /Movimento intradiário dos 12 papéis/); assert.match(html, /id="strengthOpenTable"/); assert.match(html, /Impacto estimado/);
  assert.match(client, /renderStrengthOpenTable/); assert.match(client, /Impacto líquido desde a abertura/); assert.match(client, /openContribution/);
  assert.match(client, /data-strength-open-column/); assert.match(client, /strengthOpenSortDirection/); assert.match(client, /\(\(current - open\) \/ open\) \* 100/); assert.doesNotMatch(client, /Math\.abs\(item\.openContribution\)/); assert.match(client, /Dia × fech\. ant\./); assert.match(client, /Cotação.*defasagem/); assert.match(html, /Compare as bases/);
  assert.match(strength, /changeFromOpen/); assert.match(strength, /openContribution/); assert.match(css, /open-move-table/); assert.match(css, /open-move-head button/);
});

test("pagina identifica fontes e ressalva informativa", async () => {
  const html = await read("b3.html");
  assert.match(html, /Informativo, não recomendação/); assert.match(html, /TradingView/); assert.match(html, /brapi\.dev/); assert.match(html, /BDI oficial da B3/);
});

test("funcoes de mercado nao exigem segredo no cliente", async () => {
  const [client, market, news] = await Promise.all([read("b3.js"), read("netlify/functions/b3-market.mjs"), read("netlify/functions/b3-news.mjs")]);
  assert.doesNotMatch(client, /token=/i); assert.match(market, /brapi\.dev/); assert.match(news, /news\.google\.com\/rss/);
});

test("graficos proprios incluem media de acoes e direcao consolidada", async () => {
  const [html, client, series] = await Promise.all([read("b3.html"), read("b3.js"), read("netlify/functions/b3-series.mjs")]);
  assert.match(html, /Commodity × média das ações/); assert.match(html, /id="directionCard"/); assert.match(html, /id="d1Futures"/);
  assert.match(client, /averageSeries/); assert.match(client, /Viés provável de alta/); assert.match(series, /JALL3\.SA/); assert.match(series, /AGRO3\.SA/);
});
