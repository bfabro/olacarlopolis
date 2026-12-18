/* Painel B3 publico - v12 */
(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const money = (value) => Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const number = (value, digits = 0) => Number(value).toLocaleString("pt-BR", { maximumFractionDigits: digits });
  const percent = (value) => `${Number(value) > 0 ? "+" : ""}${number(value, 2)}%`;
  const dateBR = (value) => { const raw = String(value || ""); const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T12:00:00Z` : raw); return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(date); };
  const timeBR = (value) => { const date = new Date(value); return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(date) : "—"; };
  const state = { tab: "resumo", news: [], governmentNews: [], hourlyNews: [], newsView: "cards", newsUpdatedAt: null, newsTodayCount: 0, governmentNewsCount: 0, dayAgenda: null, dayAgendaPromise: null, agendaFilter: "all", commodity: "brent", index: "ibov", indexPeriod: "1d", indexPeriodData: null, indexPeriodKey: null, indexPeriodRequests: new Map(), overview: null, overviewPromise: null, strength: null, strengthPromise: null, strengthTicker: "VALE3", strengthSort: "weight", strengthSortDirection: "desc", strengthOpenSort: "openContribution", strengthOpenSortDirection: "desc", strengthView: "stocks", premarket: null, premarketPromise: null, premarketCommodity: "brent", usEvents: [], usEventsPromise: null, brokers: null, brokersPromise: null, brokerContract: "WIN", groups: new Map(), groupRequests: new Map() };

  const commodities = [
    { id: "brent", title: "Petróleo Brent", group: "Energia", icon: "BR", assets: ["PETR4", "PETR3", "PRIO3", "RECV3"], summary: "Alta do Brent tende a elevar a receita em reais das produtoras. Refino, câmbio, política de preços e produção podem alterar o efeito." },
    { id: "iron", title: "Minério de ferro", group: "Metais", icon: "FE", assets: ["VALE3", "CMIN3", "CSNA3", "GGBR4"], summary: "A demanda chinesa e o preço do minério afetam mineradoras diretamente e siderúrgicas de forma combinada com aço, carvão e câmbio." },
    { id: "gold", title: "Ouro", group: "Metais", icon: "AU", assets: ["AURA33", "GOLD11"], summary: "O ouro costuma reagir a juros reais, dólar e aversão ao risco. AURA33 tem ainda risco operacional e cambial; GOLD11 acompanha o metal." },
    { id: "soy", title: "Soja", group: "Agrícola", icon: "SO", assets: ["SLCE3", "AGRO3", "SOJA3", "RANI3"], summary: "Preço internacional e câmbio influenciam receitas do agro. Custos, clima, produtividade e hedge definem quanto chega ao resultado." },
    { id: "coffee", title: "Café e agro", group: "Agrícola", icon: "CF", assets: ["JALL3", "AGRO3"], summary: "Esta cesta compara o café internacional com a média normalizada de JALL3 e AGRO3. É uma referência visual de correlação, não uma relação causal perfeita." },
    { id: "sugar", title: "Açúcar", group: "Agrícola", icon: "AC", assets: ["SMTO3", "RAIZ4", "JALL3"], summary: "O mix açúcar/etanol, petróleo e câmbio altera a rentabilidade de usinas. Dívida e produtividade também são decisivas." }
  ];
  const indices = [
    { id: "ibov", label: "Ibovespa" }, { id: "spx", label: "S&P 500" }, { id: "nasdaq", label: "Nasdaq" },
    { id: "dow", label: "Dow Jones" }, { id: "dax", label: "DAX" }, { id: "nikkei", label: "Nikkei 225" }, { id: "china", label: "Xangai" }
  ];
  const indexPeriods = {
    "1d": { label: "Hoje", caption: "Base 100 na abertura do período · pontos a cada 5 minutos", intraday: true },
    "5d": { label: "5 dias", caption: "Base 100 no início do período · pontos a cada 15 minutos", intraday: true },
    "1mo": { label: "1 mês", caption: "Base 100 no início do período · fechamento diário", intraday: false },
    "3mo": { label: "3 meses", caption: "Base 100 no início do período · fechamento diário", intraday: false },
    "6mo": { label: "6 meses", caption: "Base 100 no início do período · fechamento diário", intraday: false },
    "1y": { label: "1 ano", caption: "Base 100 no início do período · fechamento diário", intraday: false },
    custom: { label: "Datas escolhidas", caption: "Base 100 na primeira data selecionada · fechamento diário", intraday: false }
  };

  function newYorkOpenMinutes(now = new Date()) {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    for (let hour = 12; hour <= 15; hour += 1) {
      const candidate = new Date(Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day), hour, 30));
      const ny = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "2-digit", minute: "2-digit", hour12: false }).format(candidate);
      if (ny === "09:30") {
        const sp = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", hour12: false }).format(candidate).split(":").map(Number);
        return sp[0] * 60 + sp[1];
      }
    }
    return 690;
  }

  function tradeEvents(now = new Date()) {
    const nyOpen = newYorkOpenMinutes(now); const nyLabel = `${String(Math.floor(nyOpen / 60)).padStart(2, "0")}:${String(nyOpen % 60).padStart(2, "0")}`;
    return [
      { id: "futures", time: 540, label: "Abertura de WIN e WDO", detail: "Futuros começam a formar a primeira referência local. Observe dólar, índice e o exterior antes de agir.", level: "high" },
      { id: "preopen", time: 585, label: "Pré-abertura das ações", detail: "Leilão entre 09:45 e 10:00. Preço teórico e desequilíbrio de ofertas podem mudar rapidamente.", level: "medium" },
      { id: "stocks", time: 600, label: "Abertura do mercado à vista", detail: "Janela de maior descoberta de preço. Evite confundir volatilidade inicial com tendência confirmada.", level: "high" },
      { id: "ny", time: nyOpen, label: `Abertura de Nova York (${nyLabel})`, detail: "S&P 500, Nasdaq, dólar e juros americanos podem aumentar a volatilidade da B3.", level: "high" },
      { id: "dollar", time: 950, label: "Formação do ajuste do dólar", detail: "Entre 15:50 e 16:00, a apuração do ajuste de DOL/WDO pode elevar o fluxo e a volatilidade.", level: "medium" },
      { id: "close", time: 1075, label: "Call de fechamento das ações", detail: "Das 17:55 às 18:00. Rebalanceamentos e ordens de fechamento podem distorcer o movimento final.", level: "high" },
      { id: "wdo-close", time: 1110, label: "Encerramento do WDO", detail: "Fim da negociação regular do minidólar às 18:30, conforme a grade vigente.", level: "low" }
    ].sort((a, b) => a.time - b.time);
  }

  const agendaTime = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  const agendaTodayKey = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

  function dayAgendaEvents(now = new Date()) {
    const today = agendaTodayKey(now);
    const market = tradeEvents(now).map((item) => ({ id: `market-${item.id}`, category: "market", timeSort: item.time, timeLabel: agendaTime(item.time), importance: item.level, title: item.label, detail: item.detail, watch: item.level === "high" ? "Horário com maior chance de mudança de liquidez e volatilidade; confirme preço e volume antes de agir." : "Use como referência operacional e evite interpretar o horário isoladamente." }));
    const indicators = state.usEvents.filter((item) => item.localDate === today).map((item) => ({ id: `us-${item.id || item.label}-${item.time}`, category: "indicator", timeSort: item.time, timeLabel: agendaTime(item.time), importance: item.importance || "medium", title: `EUA · ${item.label}`, detail: item.detail, watch: `${item.good || "Se vier favorável, confirme a reação de dólar e juros."} ${item.bad || "Se vier desfavorável, observe pressão sobre emergentes."}`, sourceUrl: item.sourceUrl }));
    const expiries = (state.dayAgenda?.todayExpirations || []).map((item, index) => ({ ...item, id: `expiry-${item.type}-${index}`, category: "expiry" }));
    return [...market, ...indicators, ...expiries].sort((a, b) => a.timeSort - b.timeSort || (a.category === "expiry" ? -1 : 1));
  }

  function activateAgendaFilter(filter) {
    state.agendaFilter = ["expiry", "indicator", "market"].includes(filter) ? filter : "all";
    $$('[data-agenda-filter]').forEach((button) => { const active = button.dataset.agendaFilter === state.agendaFilter; button.classList.toggle("is-active", active); button.setAttribute("aria-selected", String(active)); });
    renderDayAgenda();
  }

  function renderDayAgenda(now = new Date()) {
    const list = $("#dayAgendaList"); if (!list) return; const events = dayAgendaEvents(now); const filtered = state.agendaFilter === "all" ? events : events.filter((item) => item.category === state.agendaFilter); const expiries = events.filter((item) => item.category === "expiry"); const indicators = events.filter((item) => item.category === "indicator"); const clock = marketMinutes(now); const nextTimed = events.find((item) => item.timeSort > clock.minutes && item.category !== "expiry");
    $("#dayAgendaUpdated").textContent = `Hoje, ${dateBR(agendaTodayKey(now))} · atualizado às ${timeBR(now)}`;
    $("#dayAgendaKpis").innerHTML = `<span><small>Eventos acompanhados</small><strong>${events.length}</strong></span><span class="${expiries.length ? "attention" : ""}"><small>Vencimentos hoje</small><strong>${expiries.length || "Nenhum"}</strong></span><span><small>Indicadores dos EUA</small><strong>${indicators.length}</strong></span><span><small>Próximo horário</small><strong>${nextTimed ? `${nextTimed.timeLabel} · ${esc(nextTimed.title)}` : "Agenda concluída"}</strong></span>`;
    list.innerHTML = filtered.length ? filtered.map((item) => `<article class="day-agenda-item ${item.category} ${item.importance}"><time>${esc(item.timeLabel || "Pregão")}</time><div><span class="agenda-category">${item.category === "expiry" ? "Vencimento" : item.category === "indicator" ? "Indicador" : "Mercado"} · ${item.importance === "high" ? "atenção máxima" : item.importance === "medium" ? "atenção moderada" : "atenção informativa"}</span><h3>${esc(item.title)}</h3><p>${esc(item.detail)}</p><strong>Ao que ficar atento</strong><p>${esc(item.watch)}</p>${item.sourceUrl ? `<a href="${esc(item.sourceUrl)}" target="_blank" rel="noopener">Consultar fonte oficial</a>` : ""}</div></article>`).join("") : '<div class="agenda-empty"><strong>Nenhum item neste filtro para hoje.</strong><span>Use “Tudo do dia” para visualizar a agenda operacional completa.</span></div>';
    const upcoming = state.dayAgenda?.nextExpirations || []; $("#nextExpirations").innerHTML = upcoming.length ? upcoming.map((item) => `<a href="${esc(item.sourceUrl)}" target="_blank" rel="noopener"><time>${dateBR(item.date)}</time><span><b>${esc(item.title)}</b><small>${esc(item.watch)}</small></span></a>`).join("") : '<span class="loading-line">Próximos vencimentos indisponíveis.</span>';
  }

  async function loadDayAgenda(force = false) {
    if (state.dayAgenda && !force) { renderDayAgenda(); return state.dayAgenda; } if (state.dayAgendaPromise) return state.dayAgendaPromise; const url = force ? `/api/b3-agenda?refresh=${Date.now()}` : "/api/b3-agenda";
    state.dayAgendaPromise = apiJson(url).then((payload) => { state.dayAgenda = payload; renderDayAgenda(); return payload; }).catch((error) => { $("#dayAgendaList").innerHTML = `<div class="chart-error"><strong>Agenda temporariamente indisponível.</strong><span>${esc(error.message)}</span></div>`; return null; }).finally(() => { state.dayAgendaPromise = null; }); return state.dayAgendaPromise;
  }

  function initDayAgenda() {
    $$('[data-agenda-filter]').forEach((button) => button.addEventListener("click", () => activateAgendaFilter(button.dataset.agendaFilter)));
    loadDayAgenda(); loadUsEvents();
  }

  async function apiJson(url) {
    const response = await fetch(url, { cache: "no-store" }); const type = response.headers.get("content-type") || "";
    if (!type.includes("application/json")) throw new Error("A prévia foi aberta sem o servidor das APIs.");
    const payload = await response.json(); if (!response.ok) throw new Error(payload.message || `Falha ${response.status}`); return payload;
  }

  function initTicker() {
    const script = document.createElement("script"); script.src = "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js"; script.async = true;
    script.textContent = JSON.stringify({ symbols: [
      { proName: "BMFBOVESPA:IBOV", title: "Ibovespa" }, { proName: "BMFBOVESPA:PETR4", title: "Petrobras" }, { proName: "BMFBOVESPA:VALE3", title: "Vale" },
      { proName: "FX_IDC:USDBRL", title: "Dólar" }, { proName: "TVC:UKOIL", title: "Brent" }, { proName: "FOREXCOM:SPXUSD", title: "S&P 500" }
    ], showSymbolLogo: true, isTransparent: true, displayMode: "adaptive", colorTheme: "dark", locale: "br" });
    $(".ticker-shell .tradingview-widget-container").appendChild(script);
  }

  function renderTechnical() {
    const container = $("#technicalWidget"); if (container.querySelector("script")) return;
    container.innerHTML = '<div class="tradingview-widget-container__widget"></div>';
    const script = document.createElement("script"); script.src = "https://s3.tradingview.com/external-embedding/embed-widget-technical-analysis.js"; script.async = true;
    script.textContent = JSON.stringify({ interval: "1D", width: "100%", height: 400, isTransparent: true, symbol: "BMFBOVESPA:IBOV", showIntervalTabs: true, displayMode: "multiple", locale: "br", colorTheme: "light" });
    container.appendChild(script);
  }

  function activateTab(tab) {
    state.tab = tab;
    $$(".tab").forEach((button) => { const active = button.dataset.tab === tab; button.classList.toggle("is-active", active); button.setAttribute("aria-selected", String(active)); });
    $$(".tab-panel").forEach((panel) => { const active = panel.dataset.panel === tab; panel.hidden = !active; panel.classList.toggle("is-active", active); });
    if (tab === "commodities") loadCommodity(state.commodity);
    if (tab === "forca") { loadStrength(); if (state.strengthView === "commodities") loadPremarket(); }
    if (tab === "bolsas") { ensureOverview().catch(showIndexError); loadIndexPeriod(state.indexPeriod).catch(showIndexError); }
    if (tab === "analise") { ensureOverview().then(renderAnalysis).catch(() => {}); renderTechnical(); }
    if (tab === "daytrade") { ensureOverview().then(renderTradeContext).catch(() => {}); loadUsEvents(); }
    if (tab === "corretoras") loadBrokers();
    if (tab === "contratos") loadFutures();
    history.replaceState(null, "", `#${tab}`);
  }

  function initTabs() {
    $$(".tab").forEach((button) => button.addEventListener("click", () => activateTab(button.dataset.tab)));
    $$('[data-open-tab]').forEach((button) => button.addEventListener("click", () => { activateTab(button.dataset.openTab); $(".tabs").scrollIntoView({ behavior: "smooth" }); }));
    const hash = location.hash.slice(1); activateTab($(`.tab[data-tab="${hash}"]`) ? hash : "resumo");
  }

  function normalizeSeries(series, label, color) {
    const first = series.points?.[0]?.value || 1;
    return { label, color, points: (series.points || []).map((point) => ({ date: point.date, value: point.value / first * 100 })) };
  }

  function averageSeries(stocks) {
    const normalized = stocks.map((stock) => normalizeSeries(stock, stock.label, "")).filter((stock) => stock.points.length);
    const values = new Map(); normalized.forEach((stock) => stock.points.forEach((point) => { const row = values.get(point.date) || []; row.push(point.value); values.set(point.date, row); }));
    return [...values.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, row]) => ({ date, value: row.reduce((sum, value) => sum + value, 0) / row.length }));
  }

  function renderLineChart(container, series, caption, options = {}) {
    const usable = series.filter((item) => item.points?.length > 0);
    if (!usable.length) { container.innerHTML = '<div class="chart-error">Série histórica indisponível.</div>'; return; }
    const dates = [...new Set(usable.flatMap((item) => item.points.map((point) => point.date)))].sort();
    const allValues = usable.flatMap((item) => item.points.map((point) => point.value)); let min = Math.min(...allValues); let max = Math.max(...allValues);
    const spread = Math.max(max - min, 2); min -= spread * .12; max += spread * .12;
    const dayKey = (value) => new Intl.DateTimeFormat("en-CA", { timeZone: options.intraday ? "America/Sao_Paulo" : "UTC", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00Z` : value));
    const dayTicks = [...new Map(dates.map((date) => [dayKey(date), date])).values()];
    const tickDates = options.intraday ? (options.period === "5d" ? dayTicks : [...new Set([dates[0], dates[Math.floor((dates.length - 1) / 2)], dates.at(-1)].filter(Boolean))]) : dates;
    const showEveryDay = !options.intraday || options.period === "5d"; const width = showEveryDay ? Math.max(900, tickDates.length * 66 + 72) : 900; const rotateDates = !options.intraday && tickDates.length > 12;
    const height = rotateDates ? 390 : 360, left = 54, right = 18, top = 24, bottom = rotateDates ? 74 : 44; const innerW = width - left - right, innerH = height - top - bottom; const datePositions = new Map(dates.map((date, index) => [date, index]));
    const x = (date) => left + (datePositions.get(date) || 0) / Math.max(dates.length - 1, 1) * innerW; const y = (value) => top + (max - value) / (max - min) * innerH;
    const grids = Array.from({ length: 5 }, (_, index) => { const value = max - index * (max - min) / 4; const yy = y(value); return `<line x1="${left}" y1="${yy}" x2="${width - right}" y2="${yy}"/><text x="${left - 8}" y="${yy + 4}" text-anchor="end">${number(value, 1)}</text>`; }).join("");
    const paths = usable.map((item) => { const d = item.points.map((point, index) => `${index ? "L" : "M"}${x(point.date).toFixed(1)},${y(point.value).toFixed(1)}`).join(" "); const lineWidth = item.width || options.lineWidth || 3; const pointRadius = options.lineWidth ? 2.5 : 4; return `<path d="${d}" stroke="${item.color}" style="stroke-width:${lineWidth}px"/><circle cx="${x(item.points.at(-1).date)}" cy="${y(item.points.at(-1).value)}" r="${pointRadius}" fill="${item.color}"/>`; }).join("");
    const axisLabel = (value) => { if (!options.intraday) return dateBR(value); const date = new Date(value); return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", ...(options.period === "1d" ? { hour: "2-digit", minute: "2-digit" } : { day: "2-digit", month: "2-digit" }) }).format(date); };
    const ticks = tickDates.map((date) => { const transform = rotateDates ? ` transform="rotate(-55 ${x(date)} ${height - 18})"` : ""; const anchor = rotateDates ? "end" : "middle"; return `<text class="date" x="${x(date)}" y="${height - 18}" text-anchor="${anchor}"${transform}>${axisLabel(date)}</text>`; }).join("");
    const legend = usable.map((item) => { const change = item.points.at(-1).value - 100; return `<span><i style="background:${item.color}"></i><b>${esc(item.label)}</b><small class="${change >= 0 ? "positive" : "negative"}">${percent(change)} no período</small></span>`; }).join("");
    container.innerHTML = `<div class="chart-legend">${legend}</div><div class="chart-scroll"><svg viewBox="0 0 ${width} ${height}" style="width:${width}px" role="img" aria-label="${esc(caption)}"><g class="grid">${grids}</g><g class="axis">${ticks}</g><g class="lines">${paths}</g></svg></div><small class="chart-caption">${esc(options.caption || "Base 100 no início do período · últimos três meses · fechamento diário")}</small>`;
  }

  function renderCommodities() {
    $("#commodityList").innerHTML = commodities.map((item) => `<button class="commodity-button ${item.id === state.commodity ? "is-active" : ""}" type="button" data-commodity="${item.id}"><span class="commodity-symbol">${item.icon}</span><span><strong>${item.title}</strong><small>${item.group} · ${item.assets.join(" · ")}</small></span><b>›</b></button>`).join("");
    $$('[data-commodity]').forEach((button) => button.addEventListener("click", () => { state.commodity = button.dataset.commodity; selectCommodityMeta(); loadCommodity(state.commodity); })); selectCommodityMeta();
  }

  function selectCommodityMeta() {
    const item = commodities.find((entry) => entry.id === state.commodity) || commodities[0];
    $$('[data-commodity]').forEach((button) => button.classList.toggle("is-active", button.dataset.commodity === item.id)); $("#commodityKicker").textContent = item.group; $("#commodityTitle").textContent = item.title;
    $("#commodityImpact").innerHTML = `<p>${esc(item.summary)}</p><div class="asset-chips">${item.assets.map((asset) => `<span class="asset-chip">${asset}</span>`).join("")}</div>`;
  }

  async function loadCommodity(id) {
    selectCommodityMeta(); const container = $("#commodityChart"); if (state.groups.has(id)) { renderCommodityChart(id); return; }
    container.innerHTML = '<div class="chart-loading">Carregando commodity e média das ações…</div>';
    try { let request = state.groupRequests.get(id); if (!request) { request = apiJson(`/api/b3-series?group=${encodeURIComponent(id)}`); state.groupRequests.set(id, request); } const payload = await request; state.groups.set(id, payload); if (state.commodity === id && state.tab === "commodities") renderCommodityChart(id); }
    catch (error) { state.groupRequests.delete(id); if (state.commodity === id) container.innerHTML = `<div class="chart-error"><strong>Não foi possível carregar o gráfico.</strong><span>${esc(error.message)}</span></div>`; }
  }

  function renderCommodityChart(id) {
    const payload = state.groups.get(id); if (!payload) return; const average = { label: `Média: ${payload.stocks.map((stock) => stock.label).join(" + ")}`, color: "#2563eb", points: averageSeries(payload.stocks) };
    renderLineChart($("#commodityChart"), [normalizeSeries(payload.commodity, payload.commodity.label, "#dc2626"), average], `${payload.commodity.label} comparado à média das ações relacionadas`);
  }

  async function loadStrength(force = false) {
    if (state.strength && !force) { renderStrength(); return state.strength; } if (state.strengthPromise) return state.strengthPromise;
    const url = force ? `/api/b3-strength?live=${Date.now()}` : "/api/b3-strength";
    state.strengthPromise = apiJson(url).then((payload) => { state.strength = payload; if (!payload.items.some((item) => item.ticker === state.strengthTicker)) state.strengthTicker = payload.items[0]?.ticker; renderStrength(); return payload; }).catch((error) => { $("#strengthRanking").innerHTML = `<div class="chart-error"><strong>Força B3 temporariamente indisponível.</strong><span>${esc(error.message)}</span></div>`; $("#strengthChart").innerHTML = `<div class="chart-error"><strong>Gráfico indisponível.</strong><span>${esc(error.message)}</span></div>`; throw error; }).finally(() => { state.strengthPromise = null; }); return state.strengthPromise;
  }

  function renderStrength() {
    if (!state.strength) return; const items = state.strength.items; const net = items.reduce((sum, item) => sum + item.contribution, 0); const rising = items.filter((item) => item.change > 0).length; const topThree = [...items].sort((a, b) => b.weight - a.weight).slice(0, 3).reduce((sum, item) => sum + item.weight, 0);
    const quoteTimes = items.map((item) => new Date(item.marketTime).getTime()).filter(Number.isFinite); const quoteTime = quoteTimes.length ? Math.max(...quoteTimes) : new Date(state.strength.updatedAt).getTime(); const quoteAge = Math.max(0, Math.floor((Date.now() - quoteTime) / 60000));
    $("#strengthUpdatedAt").textContent = `Cotação ${timeBR(quoteTime)} · ${quoteAge > 1 ? `cerca de ${quoteAge} min atrás` : "recente"} · ${state.strength.source || "fonte gratuita"}`;
    $("#strengthKpis").innerHTML = `<article><span>Peso monitorado</span><strong>${number(state.strength.totalWeight, 2)}%</strong><small>dos 12 maiores papéis</small></article><article><span>Contribuição estimada</span><strong class="${net >= 0 ? "positive" : "negative"}">${percent(net)}</strong><small>efeito aproximado no índice</small></article><article><span>Amplitude</span><strong>${rising} altas · ${items.length - rising} baixas</strong><small>entre os maiores pesos</small></article><article><span>Concentração do top 3</span><strong>${number(topThree, 2)}%</strong><small>VALE3, ITUB4 e PETR4</small></article>`;
    renderStrengthOpenTable(); renderStrengthRanking(); renderStrengthChart(); renderStrengthAverageChart(); renderContributionChart(); renderStrengthInsights();
  }

  function renderStrengthOpenTable() {
    if (!state.strength) return; const rawItems = state.strength.items.map((item) => { const open = Number(item.open); const current = Number(item.current); const changeFromOpen = current > 0 && open > 0 ? ((current - open) / open) * 100 : 0; const openContribution = Number(item.weight) * changeFromOpen / 100; return { ...item, open, current, changeFromOpen, openContribution, priceFromOpen: current - open }; }); const valid = rawItems.filter((item) => item.open > 0 && item.current > 0); const rising = valid.filter((item) => item.changeFromOpen > 0).length; const average = valid.reduce((sum, item) => sum + item.changeFromOpen, 0) / Math.max(valid.length, 1); const net = valid.reduce((sum, item) => sum + item.openContribution, 0); const leader = [...valid].sort((a, b) => b.openContribution - a.openContribution)[0]; const drag = [...valid].sort((a, b) => a.openContribution - b.openContribution)[0]; const totalWeight = valid.reduce((sum, item) => sum + item.weight, 0); const direction = state.strengthOpenSortDirection === "asc" ? 1 : -1; const valueFor = (item) => state.strengthOpenSort === "ticker" ? item.ticker : item[state.strengthOpenSort]; const items = [...rawItems].sort((a, b) => { const av = valueFor(a); const bv = valueFor(b); return typeof av === "string" ? av.localeCompare(bv) * direction : (av - bv) * direction; }); const arrow = (column) => state.strengthOpenSort === column ? (state.strengthOpenSortDirection === "asc" ? " ↑" : " ↓") : "";
    const quoteTimes = rawItems.map((item) => new Date(item.marketTime).getTime()).filter(Number.isFinite); const quoteTime = quoteTimes.length ? Math.max(...quoteTimes) : new Date(state.strength.updatedAt).getTime(); const quoteAge = Math.max(0, Math.floor((Date.now() - quoteTime) / 60000));
    $("#strengthOpenUpdated").textContent = `Cotação ${timeBR(quoteTime)} · ${quoteAge > 1 ? `~${quoteAge} min de defasagem` : "recente"}`;
    $("#strengthOpenSummary").innerHTML = `<div><span>Impacto líquido desde a abertura</span><strong class="${net >= 0 ? "positive" : "negative"}">${percent(net)}</strong><small>Soma ponderada dos 12 papéis</small></div><div><span>Variação média</span><strong class="${average >= 0 ? "positive" : "negative"}">${percent(average)}</strong><small>Cada papel tem o mesmo peso na média</small></div><div><span>Amplitude intradiária</span><strong>${rising} acima · ${valid.length - rising} abaixo</strong><small>Comparação com a abertura</small></div><div><span>Maior força / pressão</span><strong>${leader?.ticker || "—"} / ${drag?.ticker || "—"}</strong><small>${leader ? percent(leader.openContribution) : "—"} · ${drag ? percent(drag.openContribution) : "—"}</small></div>`;
    $("#strengthOpenTable").innerHTML = `<div class="open-move-row open-move-head" role="row"><span>#</span><button type="button" data-strength-open-column="ticker">Papel${arrow("ticker")}</button><button type="button" data-strength-open-column="open">Abertura${arrow("open")}</button><button type="button" data-strength-open-column="current">Atual (último)${arrow("current")}</button><button type="button" data-strength-open-column="changeFromOpen">Desde abertura${arrow("changeFromOpen")}</button><button type="button" data-strength-open-column="weight">Peso${arrow("weight")}</button><button type="button" data-strength-open-column="openContribution">Impacto${arrow("openContribution")}</button></div>${items.map((item, index) => `<div class="open-move-row" role="row"><span>${String(index + 1).padStart(2, "0")}</span><span><b>${item.ticker}</b><small>${esc(item.name)}</small></span><strong>${item.open > 0 ? money(item.open) : "—"}</strong><strong>${money(item.current)}<small>Cotação ${timeBR(item.marketTime)}</small></strong><strong class="${item.changeFromOpen >= 0 ? "positive" : "negative"}">${percent(item.changeFromOpen)}<small>${item.priceFromOpen >= 0 ? "+" : "−"}${money(Math.abs(item.priceFromOpen))}</small><small class="daily-reference">Dia × fech. ant.: ${percent(item.change)}</small></strong><strong>${number(item.weight, 2)}%</strong><strong class="${item.openContribution >= 0 ? "positive" : "negative"}">${percent(item.openContribution)}</strong></div>`).join("")}<div class="open-move-row open-move-total" role="row"><span>Σ</span><span><b>TOTAL / MÉDIA</b><small>${valid.length} papéis com abertura</small></span><strong>—</strong><strong>—</strong><strong class="${average >= 0 ? "positive" : "negative"}">${percent(average)}<small>média</small></strong><strong>${number(totalWeight, 2)}%<small>peso</small></strong><strong class="${net >= 0 ? "positive" : "negative"}">${percent(net)}<small>líquido</small></strong></div>`;
    $$('[data-strength-open-column]').forEach((button) => button.addEventListener("click", () => { const column = button.dataset.strengthOpenColumn; state.strengthOpenSortDirection = state.strengthOpenSort === column ? (state.strengthOpenSortDirection === "desc" ? "asc" : "desc") : (column === "ticker" ? "asc" : "desc"); state.strengthOpenSort = column; renderStrengthOpenTable(); }));
  }

  function renderStrengthRanking() {
    const valueFor = (item) => state.strengthSort === "ticker" ? item.ticker : item[state.strengthSort]; const direction = state.strengthSortDirection === "asc" ? 1 : -1;
    const list = [...state.strength.items].sort((a, b) => { const av = valueFor(a); const bv = valueFor(b); return typeof av === "string" ? av.localeCompare(bv) * direction : (av - bv) * direction; }); const arrow = (column) => state.strengthSort === column ? (state.strengthSortDirection === "asc" ? " ↑" : " ↓") : ""; const totalWeight = state.strength.items.reduce((sum, item) => sum + item.weight, 0); const averageChange = state.strength.items.reduce((sum, item) => sum + item.change, 0) / state.strength.items.length; const totalImpact = state.strength.items.reduce((sum, item) => sum + item.contribution, 0);
    $("#strengthRanking").innerHTML = `<div class="strength-row strength-head"><span>#</span><button type="button" data-strength-column="ticker">Ação${arrow("ticker")}</button><button type="button" data-strength-column="weight">Peso${arrow("weight")}</button><button type="button" data-strength-column="current">Preço${arrow("current")}</button><button type="button" data-strength-column="change">Dia${arrow("change")}</button><button type="button" data-strength-column="contribution">Impacto${arrow("contribution")}</button></div>${list.map((item, index) => `<button class="strength-row ${item.ticker === state.strengthTicker ? "is-active" : ""}" type="button" data-strength-ticker="${item.ticker}"><span>${String(index + 1).padStart(2, "0")}</span><span><b>${item.ticker}</b><small>${esc(item.name)}</small></span><strong>${number(item.weight, 2)}%</strong><strong>${money(item.current)}</strong><strong class="${item.change >= 0 ? "positive" : "negative"}">${percent(item.change)}</strong><strong class="${item.contribution >= 0 ? "positive" : "negative"}">${percent(item.contribution)}</strong></button>`).join("")}<div class="strength-row strength-total-row"><span>Σ</span><span><b>TOTAL / MÉDIA</b><small>${state.strength.items.length} papéis</small></span><strong>${number(totalWeight, 2)}%<small>peso somado</small></strong><strong>—<small>não se soma</small></strong><strong class="${averageChange >= 0 ? "positive" : "negative"}">${percent(averageChange)}<small>média do dia</small></strong><strong class="${totalImpact >= 0 ? "positive" : "negative"}">${percent(totalImpact)}<small>impacto líquido</small></strong></div>`;
    $$('[data-strength-ticker]').forEach((button) => button.addEventListener("click", () => { state.strengthTicker = button.dataset.strengthTicker; renderStrengthRanking(); renderStrengthChart(); }));
    $$('[data-strength-column]').forEach((button) => button.addEventListener("click", () => { const column = button.dataset.strengthColumn; state.strengthSortDirection = state.strengthSort === column ? (state.strengthSortDirection === "desc" ? "asc" : "desc") : (column === "ticker" ? "asc" : "desc"); state.strengthSort = column; renderStrengthRanking(); }));
    $$('[data-strength-sort]').forEach((button) => button.classList.toggle("is-active", (button.dataset.strengthSort === "impact" ? "contribution" : button.dataset.strengthSort) === state.strengthSort));
  }

  function renderStrengthChart() {
    const item = state.strength.items.find((entry) => entry.ticker === state.strengthTicker) || state.strength.items[0]; if (!item) return; const points = item.points || []; $("#strengthChartTitle").textContent = `${item.ticker} · ${item.name}`; $("#strengthChartSector").textContent = item.sector; $("#strengthPrice").innerHTML = `<strong>${money(item.current)}</strong><span class="${item.change >= 0 ? "positive" : "negative"}">${percent(item.change)} no dia</span><small>Peso ${number(item.weight, 2)}% · impacto ${percent(item.contribution)}</small>`;
    if (points.length < 2) { $("#strengthChart").innerHTML = '<div class="chart-error"><strong>Série intradiária insuficiente.</strong><span>A cotação principal continua disponível.</span></div>'; return; }
    const width = 900; const height = 330; const pad = { left: 58, right: 20, top: 24, bottom: 35 }; const values = points.map((point) => point.value); if (item.previousClose > 0) values.push(item.previousClose); let min = Math.min(...values); let max = Math.max(...values); const margin = Math.max((max - min) * .12, max * .002); min -= margin; max += margin; const x = (index) => pad.left + index / Math.max(points.length - 1, 1) * (width - pad.left - pad.right); const y = (value) => pad.top + (max - value) / (max - min || 1) * (height - pad.top - pad.bottom); const path = points.map((point, index) => `${index ? "L" : "M"}${x(index).toFixed(1)},${y(point.value).toFixed(1)}`).join(" "); const area = `${path} L${x(points.length - 1)},${height - pad.bottom} L${x(0)},${height - pad.bottom} Z`; const color = item.change >= 0 ? "#07845b" : "#c94444"; const ticks = [0, .25, .5, .75, 1].map((part) => { const value = min + (max - min) * part; return `<g><line x1="${pad.left}" y1="${y(value)}" x2="${width - pad.right}" y2="${y(value)}"></line><text x="${pad.left - 8}" y="${y(value) + 3}" text-anchor="end">${number(value, 2)}</text></g>`; }).join(""); const timeTicks = [0, Math.floor((points.length - 1) / 2), points.length - 1].map((index) => `<text x="${x(index)}" y="${height - 9}" text-anchor="middle">${new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }).format(new Date(points[index].time))}</text>`).join(""); const previousLine = item.previousClose > min && item.previousClose < max ? `<line class="previous-line" x1="${pad.left}" y1="${y(item.previousClose)}" x2="${width - pad.right}" y2="${y(item.previousClose)}"></line><text class="previous-label" x="${width - pad.right}" y="${y(item.previousClose) - 5}" text-anchor="end">fechamento anterior</text>` : "";
    $("#strengthChart").innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Cotação intradiária de ${esc(item.ticker)}"><defs><linearGradient id="strengthArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".25"/><stop offset="1" stop-color="${color}" stop-opacity=".02"/></linearGradient></defs><g class="grid">${ticks}</g>${previousLine}<path class="strength-area" d="${area}" fill="url(#strengthArea)"></path><path class="strength-line" d="${path}" stroke="${color}"></path><g class="axis">${timeTicks}</g></svg><small class="chart-caption">Linha intradiária de 5 minutos · atualização automática a cada 60 segundos</small>`;
    const high = item.high || Math.max(...points.map((point) => point.value)); const low = item.low || Math.min(...points.map((point) => point.value)); $("#strengthRange").innerHTML = `<span><small>Abertura</small><strong>${item.open > 0 ? money(item.open) : "—"}</strong></span><span><small>Mínima</small><strong>${money(low)}</strong></span><span><small>Máxima</small><strong>${money(high)}</strong></span><span><small>Volume</small><strong>${number(item.volume)}</strong></span>`;
  }

  function renderStrengthAverageChart() {
    const items = state.strength.items.filter((item) => item.points?.length > 1); const container = $("#strengthAverageChart"); if (!items.length) { container.innerHTML = '<div class="chart-error">Séries insuficientes para calcular a média.</div>'; return; }
    const rows = new Map(); items.forEach((item) => { const first = item.points[0].value; item.points.forEach((point) => { const key = point.time; const row = rows.get(key) || []; row.push(point.value / first * 100); rows.set(key, row); }); }); let points = [...rows.entries()].filter(([, values]) => values.length >= Math.ceil(items.length * .75)).sort(([a], [b]) => a.localeCompare(b)).map(([time, values]) => ({ time, value: values.reduce((sum, value) => sum + value, 0) / values.length }));
    if (points.length < 2) { const size = Math.min(...items.map((item) => item.points.length)); points = Array.from({ length: size }, (_, index) => ({ time: items[0].points[index].time, value: items.reduce((sum, item) => sum + item.points[index].value / item.points[0].value * 100, 0) / items.length })); }
    const width = 1000; const height = 340; const pad = { left: 58, right: 20, top: 24, bottom: 38 }; const values = points.map((point) => point.value); let min = Math.min(...values, 100); let max = Math.max(...values, 100); const margin = Math.max((max - min) * .15, .15); min -= margin; max += margin; const x = (index) => pad.left + index / Math.max(points.length - 1, 1) * (width - pad.left - pad.right); const y = (value) => pad.top + (max - value) / (max - min || 1) * (height - pad.top - pad.bottom); const path = points.map((point, index) => `${index ? "L" : "M"}${x(index).toFixed(1)},${y(point.value).toFixed(1)}`).join(" "); const area = `${path} L${x(points.length - 1)},${height - pad.bottom} L${x(0)},${height - pad.bottom} Z`; const change = points.at(-1).value - 100; const color = change >= 0 ? "#2563eb" : "#c94444"; const ticks = [0, .25, .5, .75, 1].map((part) => { const value = min + (max - min) * part; return `<g><line x1="${pad.left}" y1="${y(value)}" x2="${width - pad.right}" y2="${y(value)}"></line><text x="${pad.left - 8}" y="${y(value) + 3}" text-anchor="end">${number(value, 2)}</text></g>`; }).join(""); const timeTicks = [0, Math.floor((points.length - 1) / 2), points.length - 1].map((index) => `<text x="${x(index)}" y="${height - 10}" text-anchor="middle">${new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }).format(new Date(points[index].time))}</text>`).join("");
    container.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Média intradiária dos doze maiores papéis"><defs><linearGradient id="averageStrengthArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".24"/><stop offset="1" stop-color="${color}" stop-opacity=".02"/></linearGradient></defs><g class="grid">${ticks}</g><line class="average-base-line" x1="${pad.left}" y1="${y(100)}" x2="${width - pad.right}" y2="${y(100)}"></line><path class="strength-area" d="${area}" fill="url(#averageStrengthArea)"></path><path class="strength-line" d="${path}" stroke="${color}"></path><g class="axis">${timeTicks}</g></svg><small class="chart-caption">Base 100 na primeira cotação · média simples das séries intradiárias</small>`;
    const averageDay = items.reduce((sum, item) => sum + item.change, 0) / items.length; const rising = items.filter((item) => item.change > 0).length; const best = [...items].sort((a, b) => b.change - a.change)[0]; const worst = [...items].sort((a, b) => a.change - b.change)[0]; $("#strengthAverageValue").innerHTML = `<div><small>Índice médio agora</small><strong class="${change >= 0 ? "positive" : "negative"}">${number(points.at(-1).value, 2)}</strong></div><div><small>Desde a primeira cotação</small><span class="${change >= 0 ? "positive" : "negative"}">${percent(change)}</span></div><p>${change >= 0 ? "A cesta está, em média, acima" : "A cesta está, em média, abaixo"} do nível 100 usado como ponto inicial.</p>`; $("#strengthAverageSummary").innerHTML = `<div><span>Variação média no dia</span><strong class="${averageDay >= 0 ? "positive" : "negative"}">${percent(averageDay)}</strong><small>Média simples da coluna “Dia”</small></div><div><span>Amplitude da cesta</span><strong>${rising} altas · ${items.length - rising} baixas</strong><small>Quantidade de ações em cada direção</small></div><div><span>Maior alta</span><strong class="positive">${best.ticker} · ${percent(best.change)}</strong><small>Melhor desempenho entre os 12</small></div><div><span>Maior baixa</span><strong class="negative">${worst.ticker} · ${percent(worst.change)}</strong><small>Pior desempenho entre os 12</small></div>`; $("#strengthAverageAssets").innerHTML = items.map((item) => `<span>${item.ticker}</span>`).join("");
  }

  function renderContributionChart() {
    const items = [...state.strength.items].sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution)).slice(0, 10); const max = Math.max(...items.map((item) => Math.abs(item.contribution)), .001);
    $("#contributionChart").innerHTML = items.map((item) => { const size = Math.abs(item.contribution) / max * 50; const side = item.contribution >= 0 ? "up" : "down"; return `<div><span>${item.ticker}<small>${number(item.weight, 2)}% do IBOV</small></span><section><i class="${side}" style="width:${size}%"></i></section><strong class="${item.contribution >= 0 ? "positive" : "negative"}">${percent(item.contribution)}</strong></div>`; }).join("");
  }

  function renderStrengthInsights() {
    const items = state.strength.items; const net = items.reduce((sum, item) => sum + item.contribution, 0); const leader = [...items].sort((a, b) => b.contribution - a.contribution)[0]; const drag = [...items].sort((a, b) => a.contribution - b.contribution)[0]; const sectors = Object.entries(items.reduce((map, item) => { map[item.sector] = (map[item.sector] || 0) + item.contribution; return map; }, {})).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])); const rising = items.filter((item) => item.change > 0).length; const concentrated = Math.abs(leader.contribution) > Math.abs(net) * .6; const badge = $("#strengthBias"); badge.className = `badge ${net > .08 ? "positive" : net < -.08 ? "negative" : "neutral"}`; badge.textContent = net > .08 ? "Pressão positiva" : net < -.08 ? "Pressão negativa" : "Forças equilibradas";
    $("#strengthInsights").innerHTML = `<div><span>Principal força</span><strong class="positive">${leader.ticker} · ${percent(leader.contribution)}</strong><small>${leader.name} combina peso de ${number(leader.weight, 2)}% com variação de ${percent(leader.change)}.</small></div><div><span>Principal detrator</span><strong class="negative">${drag.ticker} · ${percent(drag.contribution)}</strong><small>${drag.name} é o maior freio entre os papéis monitorados.</small></div><div><span>Setor dominante</span><strong>${sectors[0][0]} · ${percent(sectors[0][1])}</strong><small>Efeito agregado das empresas desse setor na amostra.</small></div><div><span>Qualidade do movimento</span><strong>${rising}/${items.length} papéis em alta</strong><small>${concentrated ? "Movimento concentrado em poucos nomes; exige cautela." : "Movimento relativamente distribuído entre os maiores pesos."}</small></div>`;
  }

  function initStrength() {
    $$('[data-strength-sort]').forEach((button) => button.addEventListener("click", () => { state.strengthSort = button.dataset.strengthSort === "impact" ? "contribution" : button.dataset.strengthSort; state.strengthSortDirection = "desc"; if (state.strength) renderStrengthRanking(); }));
    $$('[data-strength-view]').forEach((button) => button.addEventListener("click", () => setStrengthView(button.dataset.strengthView)));
  }

  function setStrengthView(view) {
    state.strengthView = view; const commoditiesView = view === "commodities"; $("#strengthViewStocks").hidden = commoditiesView; $("#strengthViewCommodities").hidden = !commoditiesView; $("#strengthViewTitle").textContent = commoditiesView ? "Commodities que antecipam a abertura" : "Ações com mais força no Ibovespa";
    $$('[data-strength-view]').forEach((button) => { const active = button.dataset.strengthView === view; button.classList.toggle("is-active", active); button.setAttribute("aria-selected", String(active)); }); if (commoditiesView) loadPremarket(); else if (state.strength) renderStrength();
  }

  async function loadPremarket(force = false) {
    if (state.premarket && !force) { renderPremarket(); return state.premarket; } if (state.premarketPromise) return state.premarketPromise; const url = force ? `/api/b3-premarket?live=${Date.now()}` : "/api/b3-premarket";
    state.premarketPromise = apiJson(url).then((payload) => { state.premarket = payload; if (!payload.items.some((item) => item.id === state.premarketCommodity)) state.premarketCommodity = payload.items[0]?.id; renderPremarket(); return payload; }).catch((error) => { $("#premarketList").innerHTML = `<div class="chart-error"><strong>Commodities temporariamente indisponíveis.</strong><span>${esc(error.message)}</span></div>`; $("#premarketChart").innerHTML = `<div class="chart-error"><strong>Gráfico indisponível.</strong><span>${esc(error.message)}</span></div>`; throw error; }).finally(() => { state.premarketPromise = null; }); return state.premarketPromise;
  }

  function renderPremarket() {
    if (!state.premarket) return; const items = state.premarket.items; const brent = items.find((item) => item.id === "brent"); const iron = items.find((item) => item.id === "iron"); const positive = items.filter((item) => item.change > 0).length; const coreWeight = (brent?.directWeight || 0) + (iron?.directWeight || 0); const corePressure = brent && iron ? (brent.change * brent.directWeight + iron.change * iron.directWeight) / coreWeight : 0;
    $("#premarketUpdatedAt").textContent = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date(state.premarket.updatedAt)); $("#strengthUpdatedAt").textContent = `${$("#premarketUpdatedAt").textContent} · possível atraso`;
    const clock = marketMinutes(); $("#premarketPhase").textContent = clock.minutes < 540 ? "Preparação antes das 9h" : clock.minutes < 600 ? "Janela ativa: futuros abertos, ações fechadas" : "Ações abertas: valide se o sinal foi confirmado";
    $("#premarketKpis").innerHTML = `<article><span>Exposição petróleo + minério</span><strong>${number(coreWeight, 2)}%</strong><small>peso direto aproximado no Ibovespa</small></article><article><span>Pressão ponderada</span><strong class="${corePressure >= 0 ? "positive" : "negative"}">${percent(corePressure)}</strong><small>Brent e minério pelos pesos relacionados</small></article><article><span>Amplitude das commodities</span><strong>${positive} altas · ${items.length - positive} baixas</strong><small>na amostra monitorada</small></article>`;
    $("#premarketList").innerHTML = [...items].sort((a, b) => (b.directWeight || -1) - (a.directWeight || -1)).map((item, index) => `<button class="premarket-item ${item.id === state.premarketCommodity ? "is-active" : ""}" type="button" data-premarket-id="${item.id}"><span>${String(index + 1).padStart(2, "0")}</span><span><b>${esc(item.name)}</b><small>${item.intraday ? item.assets.join(" · ") : `D-1 · ${item.assets.join(" · ")}`}</small></span><strong>${item.directWeight == null ? "Influência indireta" : `${number(item.directWeight, 2)}% do IBOV`}</strong><strong class="${item.change >= 0 ? "positive" : "negative"}">${percent(item.change)}</strong></button>`).join(""); $$('[data-premarket-id]').forEach((button) => button.addEventListener("click", () => { state.premarketCommodity = button.dataset.premarketId; renderPremarket(); })); renderPremarketChart(); renderPremarketInsights(brent, iron, corePressure);
  }

  function renderPremarketChart() {
    const item = state.premarket.items.find((entry) => entry.id === state.premarketCommodity) || state.premarket.items[0]; if (!item) return; const points = item.points || []; $("#premarketChartTitle").textContent = item.name; $("#premarketChartWeight").textContent = item.directWeight == null ? "INFLUÊNCIA INDIRETA" : `${number(item.directWeight, 2)}% DO IBOV`; $("#premarketPrice").innerHTML = `<strong>${number(item.current, 2)}</strong><span class="${item.change >= 0 ? "positive" : "negative"}">${percent(item.change)} no dia</span><small>${esc(item.unit)}</small>`; $("#premarketAssets").innerHTML = `<p>${esc(item.note)}</p><div>${item.assets.map((asset) => `<span>${asset}</span>`).join("")}</div>`;
    if (points.length < 2) { $("#premarketChart").innerHTML = '<div class="chart-error"><strong>Série insuficiente.</strong><span>A cotação principal continua disponível.</span></div>'; return; } const width = 900; const height = 330; const pad = { left: 58, right: 20, top: 24, bottom: 35 }; const values = points.map((point) => point.value); if (item.previousClose > 0) values.push(item.previousClose); let min = Math.min(...values); let max = Math.max(...values); const margin = Math.max((max - min) * .12, max * .002); min -= margin; max += margin; const x = (index) => pad.left + index / Math.max(points.length - 1, 1) * (width - pad.left - pad.right); const y = (value) => pad.top + (max - value) / (max - min || 1) * (height - pad.top - pad.bottom); const path = points.map((point, index) => `${index ? "L" : "M"}${x(index).toFixed(1)},${y(point.value).toFixed(1)}`).join(" "); const color = item.change >= 0 ? "#07845b" : "#c94444"; const ticks = [0, .25, .5, .75, 1].map((part) => { const value = min + (max - min) * part; return `<g><line x1="${pad.left}" y1="${y(value)}" x2="${width - pad.right}" y2="${y(value)}"></line><text x="${pad.left - 8}" y="${y(value) + 3}" text-anchor="end">${number(value, 2)}</text></g>`; }).join(""); const label = (point) => item.intraday ? new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }).format(new Date(point.time)) : new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", day: "2-digit", month: "2-digit" }).format(new Date(point.time)); const timeTicks = [0, Math.floor((points.length - 1) / 2), points.length - 1].map((index) => `<text x="${x(index)}" y="${height - 9}" text-anchor="middle">${label(points[index])}</text>`).join(""); $("#premarketChart").innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Cotação de ${esc(item.name)}"><g class="grid">${ticks}</g><path class="strength-line" d="${path}" stroke="${color}"></path><g class="axis">${timeTicks}</g></svg><small class="chart-caption">${item.intraday ? "Futuros internacionais · intervalo de 5 minutos" : "Referência diária D-1 · série intradiária gratuita indisponível"}</small>`;
  }

  function renderPremarketInsights(brent, iron, pressure) {
    const badge = $("#premarketBias"); const aligned = brent && iron && Math.sign(brent.change) === Math.sign(iron.change); const tone = pressure > .25 ? "positive" : pressure < -.25 ? "negative" : "neutral"; badge.className = `badge ${tone}`; badge.textContent = tone === "positive" ? "Pressão favorável" : tone === "negative" ? "Pressão desfavorável" : "Sinais mistos"; $("#premarketInsights").innerHTML = `<div><span>Petróleo</span><strong class="${brent?.change >= 0 ? "positive" : "negative"}">Brent ${percent(brent?.change || 0)}</strong><small>Observe PETR4, PETR3 e PRIO3 no leilão e compare com as ADRs.</small></div><div><span>Mineração</span><strong class="${iron?.change >= 0 ? "positive" : "negative"}">Minério ${percent(iron?.change || 0)}</strong><small>Vale responde também a China, câmbio e prêmio/desconto do minério físico.</small></div><div><span>Convergência</span><strong>${aligned ? "Petróleo e minério alinhados" : "Sinais divergentes"}</strong><small>${aligned ? "Os dois maiores blocos apontam para o mesmo lado, mas ainda exigem confirmação." : "Evite extrapolar uma única commodity para todo o índice."}</small></div><div><span>Checklist 9h–10h</span><strong>WIN · WDO · ADRs · notícias</strong><small>Confirme se futuros locais e ativos no exterior validam a leitura das commodities.</small></div>`;
  }

  function renderIndices() {
    $("#indexButtons").innerHTML = [...indices, { id: "all", label: "Todas + média" }].map((item) => `<button class="index-button ${item.id === state.index ? "is-active" : ""}" type="button" data-index="${item.id}">${item.label}</button>`).join("");
    $$('[data-index]').forEach((button) => button.addEventListener("click", () => { state.index = button.dataset.index; renderSelectedIndex(); }));
    $$('[data-index-period]').forEach((button) => button.addEventListener("click", () => { state.indexPeriod = button.dataset.indexPeriod; loadIndexPeriod(state.indexPeriod).catch(showIndexError); }));
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date()); const monthAgo = new Date(); monthAgo.setDate(monthAgo.getDate() - 30); $("#indexDateTo").value = today; $("#indexDateFrom").value = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(monthAgo);
    $("#indexDateForm").addEventListener("submit", (event) => { event.preventDefault(); const from = $("#indexDateFrom").value; const to = $("#indexDateTo").value; if (!from || !to || from >= to) { $("#indexPeriodStatus").textContent = "Escolha uma data inicial anterior à final."; return; } state.indexPeriod = "custom"; loadIndexPeriod("custom", from, to).catch(showIndexError); });
  }

  function renderIndexSummary() {
    if (!state.overview) return; const listed = indices.map((item) => state.overview.indices[item.id]);
    $("#indexSummary").innerHTML = indices.map((item) => { const data = state.overview.indices[item.id]; const tone = data.change1d >= 0 ? "positive" : "negative"; return `<article><span>${item.label}</span><strong>${number(data.current, data.current < 1000 ? 2 : 0)}</strong><small class="${tone}">${percent(data.change1d)} no dia</small><em>Cotação ${timeBR(data.marketTime)}</em></article>`; }).join("");
    const sum = listed.reduce((total, item) => total + item.change1d, 0); const average = sum / listed.length; const highs = listed.filter((item) => item.change1d > 0).length;
    $("#aggregateStats").innerHTML = `<article><span>Soma das variações</span><strong class="${sum >= 0 ? "positive" : "negative"}">${percent(sum)}</strong></article><article><span>Média das bolsas</span><strong class="${average >= 0 ? "positive" : "negative"}">${percent(average)}</strong></article><article><span>Amplitude global</span><strong>${highs} altas · ${listed.length - highs} baixas</strong></article>`; renderInfluenceProbability(); updateLiveTimestamps();
  }

  function renderInfluenceProbability() {
    if (!state.overview) return; const weights = [
      ["spx", "S&P 500", 35], ["nasdaq", "Nasdaq", 20], ["dow", "Dow Jones", 10], ["dax", "DAX", 12], ["china", "Xangai", 15], ["nikkei", "Nikkei", 8]
    ];
    const entries = weights.map(([id, label, weight]) => { const change = state.overview.indices[id]?.change1d || 0; return { label, weight, change, contribution: change * weight / 100 }; });
    const pressure = entries.reduce((sum, item) => sum + item.contribution, 0); const highProbability = Math.max(10, Math.min(90, 50 + pressure * 18)); const lowProbability = 100 - highProbability; const maxContribution = Math.max(...entries.map((item) => Math.abs(item.contribution)), .01);
    const direction = highProbability >= 57 ? "Pressão externa mais favorável à alta" : highProbability <= 43 ? "Pressão externa mais favorável à baixa" : "Pressão externa equilibrada";
    $("#influenceProbability").innerHTML = `<div class="probability-head"><div><span>Leitura ponderada</span><strong>${direction}</strong></div><div class="probability-values"><b class="negative">${number(lowProbability, 0)}% baixa</b><b class="positive">${number(highProbability, 0)}% alta</b></div></div><div class="probability-track"><i style="width:${highProbability}%"></i></div><div class="influence-bars">${entries.map((item) => { const size = Math.abs(item.contribution) / maxContribution * 50; const side = item.contribution >= 0 ? "up" : "down"; return `<div><span>${item.label}<small>peso ${item.weight}%</small></span><section><i class="${side}" style="width:${size}%"></i></section><strong class="${item.change >= 0 ? "positive" : "negative"}">${percent(item.change)}</strong></div>`; }).join("")}</div>`;
  }

  function updateLiveTimestamps() {
    if (!state.overview?.updatedAt) return; const value = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date(state.overview.updatedAt));
    $("#indicesUpdated").textContent = `${value} · possível atraso da fonte`; $("#tradeUpdatedAt").textContent = `${value} · automática a cada 60s`;
  }

  function renderSelectedIndex() {
    const source = state.indexPeriodData?.indices ? state.indexPeriodData : state.overview; if (!source) return; $$('[data-index]').forEach((button) => button.classList.toggle("is-active", button.dataset.index === state.index)); $$('[data-index-period]').forEach((button) => button.classList.toggle("is-active", button.dataset.indexPeriod === state.indexPeriod)); const period = indexPeriods[state.indexPeriod] || indexPeriods["3mo"];
    if (state.index === "all") {
      const colors = ["#dc2626", "#2563eb", "#7c3aed", "#ea580c", "#0891b2", "#ca8a04", "#db2777"]; const listed = indices.map((item, index) => normalizeSeries(source.indices[item.id], item.label, colors[index]));
      const average = { label: "Média global", color: "#071c2b", width: 2.4, points: averageSeries(indices.map((item) => source.indices[item.id])) }; $("#indexTitle").textContent = "Todas as bolsas + média global"; $("#indexPeriodStatus").textContent = `${source.period?.fallback ? "Hoje / última sessão disponível" : period.label} · comparação normalizada`;
      renderLineChart($("#indexChart"), [...listed, average], "Comparação de todas as bolsas e sua média global", { intraday: period.intraday, period: state.indexPeriod, caption: period.caption, lineWidth: 1.35 }); return;
    }
    const data = source.indices[state.index]; if (!data) return; const shownPeriod = data.period?.fallback ? "Última sessão disponível" : period.label; $("#indexTitle").textContent = data.label; $("#indexPeriodStatus").textContent = `${shownPeriod} · atual ${number(data.current, data.current < 1000 ? 2 : 0)} · cotação ${timeBR(data.marketTime)}`; renderLineChart($("#indexChart"), [normalizeSeries(data, data.label, "#0a7a61")], `Evolução do ${data.label}`, { intraday: period.intraday, period: state.indexPeriod, caption: data.period?.fallback ? "Base 100 na última sessão disponível · pontos a cada 5 minutos" : period.caption, lineWidth: 1.35 });
  }
  function showIndexError(error) { $("#indexChart").innerHTML = `<div class="chart-error"><strong>Bolsas temporariamente indisponíveis.</strong><span>${esc(error.message)}</span></div>`; }

  async function loadIndexPeriod(period, from = "", to = "") {
    const key = `${period}:${from}:${to}`; state.indexPeriod = period; state.indexPeriodKey = key; $$('[data-index-period]').forEach((button) => button.classList.toggle("is-active", button.dataset.indexPeriod === period)); $("#indexPeriodStatus").textContent = "Carregando período…"; $("#indexChart").innerHTML = '<div class="chart-loading">Buscando histórico das bolsas…</div>';
    if (state.indexPeriodRequests.has(key)) { state.indexPeriodData = await state.indexPeriodRequests.get(key); if (state.indexPeriodKey === key) renderSelectedIndex(); return state.indexPeriodData; }
    const query = period === "custom" ? `from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}` : `period=${encodeURIComponent(period)}`; const request = apiJson(`/api/b3-series?${query}&live=${Date.now()}`); state.indexPeriodRequests.set(key, request);
    try { const payload = await request; if (state.indexPeriodKey === key) { state.indexPeriodData = payload; renderSelectedIndex(); } return payload; } catch (error) { state.indexPeriodRequests.delete(key); throw error; }
  }

  async function ensureOverview(force = false) {
    if (state.overview && !force) return state.overview; if (state.overviewPromise) return state.overviewPromise;
    const url = force ? `/api/b3-series?live=${Date.now()}` : "/api/b3-series";
    state.overviewPromise = apiJson(url).then((payload) => { state.overview = payload; renderQuotes(); renderSummaryTrend(); renderIndexSummary(); renderAnalysis(); renderTradeContext(); if (state.tab === "bolsas") renderSelectedIndex(); if (state.tab === "corretoras" && state.brokers) renderBrokers(); return payload; }).finally(() => { state.overviewPromise = null; }); return state.overviewPromise;
  }

  function renderQuotes() {
    if (!state.overview) return; const quotes = state.overview.quotes || [];
    $("#quoteGrid").innerHTML = quotes.map((quote) => { const tone = quote.change1d > 0 ? "positive" : quote.change1d < 0 ? "negative" : "neutral"; return `<article class="quote-card"><div class="quote-top"><div><span class="quote-ticker">${esc(quote.label)}</span><span class="quote-name">B3 · fechamento mais recente</span></div><span class="quote-change ${tone}">${percent(quote.change1d)}</span></div><strong class="quote-price">${money(quote.current)}</strong><div class="quote-foot"><span>Volume ${number(quote.volume || 0)}</span></div></article>`; }).join("");
    $("#quotesUpdated").textContent = `Atualizado ${new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(state.overview.updatedAt))} · Yahoo Finance`;
    const average = quotes.reduce((sum, quote) => sum + quote.change1d, 0) / Math.max(quotes.length, 1); const bias = $("#marketBias"); bias.className = `badge ${average > .35 ? "positive" : average < -.35 ? "negative" : "neutral"}`; bias.textContent = average > .35 ? "Amostra com viés positivo" : average < -.35 ? "Amostra com viés negativo" : "Leitura mista na amostra";
  }

  function renderSummaryTrend() {
    if (!state.overview) return; const ibov = state.overview.indices.ibov; const dollar = state.overview.macro.usdbrl; const classify = (item) => { const fromOpen = item.open > 0 ? (item.current / item.open - 1) * 100 : item.change1d; const aligned = Math.sign(fromOpen) === Math.sign(item.change1d) || Math.abs(fromOpen) < .05; const strength = Math.abs(item.change1d); const direction = strength < .15 ? "Lateral" : item.change1d > 0 ? (strength >= .8 && aligned ? "Alta forte" : "Alta") : (strength >= .8 && aligned ? "Baixa forte" : "Baixa"); const tone = item.change1d > .15 ? "positive" : item.change1d < -.15 ? "negative" : "neutral"; const strengthScore = Math.round(Math.min(100, (Math.abs(item.change1d) / 1.5 * 45) + (Math.abs(fromOpen) * 25) + (Math.abs(item.change5d) / 4 * 20) + (aligned ? 10 : 0))); return { fromOpen, direction, tone, aligned, strengthScore }; }; const cards = [["Ibovespa", ibov, "Pontos"], ["Dólar/Real", dollar, "R$/US$"]];
    $("#summaryTrendGrid").innerHTML = cards.map(([label, item, unit]) => { const trend = classify(item); return `<div class="summary-trend-card ${trend.tone}"><div><span>${label}</span><span class="trend-status"><b class="trend-pill ${trend.tone}">${trend.direction}</b><strong>${trend.strengthScore}%</strong></span></div><strong>${label === "Ibovespa" ? number(item.current, 0) : number(item.current, 4)}</strong><small>${unit} · <b class="${item.change1d >= 0 ? "positive" : "negative"}">${percent(item.change1d)} no dia</b></small><div class="trend-strength"><span>Força da tendência</span><b>${trend.strengthScore}/100</b><i><em class="${trend.tone}" style="width:${trend.strengthScore}%"></em></i></div><div class="trend-details"><span>Desde a abertura <b class="${trend.fromOpen >= 0 ? "positive" : "negative"}">${percent(trend.fromOpen)}</b></span><span>Em 5 pregões <b class="${item.change5d >= 0 ? "positive" : "negative"}">${percent(item.change5d)}</b></span></div><p>${trend.aligned ? "Preço e variação diária apontam para a mesma direção." : "Movimento desde a abertura diverge do saldo do dia; sinal exige cautela."}</p></div>`; }).join(""); $("#summaryTrendUpdated").textContent = `Atualizado às ${new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date(state.overview.updatedAt))}`;
  }

  function renderAnalysis() {
    if (!state.overview) return; const { indices: idx, macro } = state.overview;
    const signals = [
      { label: "Ibovespa 5d", value: idx.ibov.change5d, weight: 1.5 }, { label: "S&P 500 1d", value: idx.spx.change1d, weight: .8 }, { label: "Nasdaq 1d", value: idx.nasdaq.change1d, weight: .6 },
      { label: "Dólar/Real 1d", value: -macro.usdbrl.change1d, weight: .7 }, { label: "Brent 5d", value: macro.brent.change5d, weight: .45 }, { label: "Minério 5d", value: macro.iron.change5d, weight: .55 }
    ];
    const score = signals.reduce((sum, item) => sum + Math.max(-3, Math.min(3, item.value)) * item.weight, 0) / signals.reduce((sum, item) => sum + item.weight, 0); const positiveCount = signals.filter((item) => item.value > .15).length; const negativeCount = signals.filter((item) => item.value < -.15).length; const confidence = Math.abs(positiveCount - negativeCount) >= 4 ? "convergência forte" : Math.abs(positiveCount - negativeCount) >= 2 ? "convergência moderada" : "sinais divididos";
    const direction = score > .65 ? "Viés provável de alta" : score < -.65 ? "Viés provável de baixa" : "Direção lateral ou indefinida"; const tone = score > .65 ? "positive" : score < -.65 ? "negative" : "neutral";
    const title = $("#directionTitle"); title.textContent = direction; title.className = tone; $("#directionCard").dataset.tone = tone; $("#directionText").textContent = `Leitura quantitativa com ${confidence}. O placar combina tendência recente, exterior, câmbio, petróleo e minério; não é previsão nem recomendação.`; $("#directionNeedle").style.left = `${Math.max(5, Math.min(95, 50 + score * 13))}%`;
    $("#directionSignals").innerHTML = signals.map((item) => `<span><small>${item.label}</small><strong class="${item.value >= 0 ? "positive" : "negative"}">${percent(item.value)}</strong></span>`).join(""); $("#analysisTimestamp").textContent = `Consolidado em ${new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(state.overview.updatedAt))}.`;
    const levels = idx.ibov.levels; if (levels) { const current = idx.ibov.current; const rows = [["S2", levels.support2, "support"], ["S1", levels.support1, "support"], ["Pivô", levels.pivot, "pivot"], ["R1", levels.resistance1, "resistance"], ["R2", levels.resistance2, "resistance"]]; $("#supportLevels").innerHTML = rows.map(([label, value, type]) => `<span class="${type}"><small>${label}</small><strong>${number(value, 0)}</strong><em>${value < current ? "abaixo" : value > current ? "acima" : "no preço"}</em></span>`).join("") + `<p>Ibovespa atual: <b>${number(current, 0)}</b> · referência: ${dateBR(levels.referenceDate)}. Níveis aproximados, não ordens de operação.</p>`; }
    const usd = macro.usdbrl; const usAligned = Math.sign(idx.spx.change1d) === Math.sign(idx.nasdaq.change1d); const commoditiesAligned = Math.sign(macro.brent.change1d) === Math.sign(macro.iron.change1d); const trendAligned = Math.sign(idx.ibov.change1d) === Math.sign(idx.ibov.change5d); const pivotDistance = levels?.pivot ? (idx.ibov.current / levels.pivot - 1) * 100 : 0; const riskMode = usd.change1d > .15 && idx.ibov.change1d < -.15 ? "Dólar firme e índice fraco reforçam um ambiente defensivo." : usd.change1d < -.15 && idx.ibov.change1d > .15 ? "Dólar cedendo e índice subindo formam uma combinação mais favorável ao risco." : "Dólar e Ibovespa não formam um sinal clássico de risco; procure confirmação nos juros e no volume.";
    $("#analysisInsights").innerHTML = `<div><span>Câmbio × bolsa</span><b>${esc(riskMode)}</b></div><div><span>Exterior</span><b>${usAligned ? `S&amp;P 500 e Nasdaq estão alinhados em ${idx.spx.change1d >= 0 ? "alta" : "baixa"}.` : "S&amp;P 500 e Nasdaq divergem; a leitura externa perde força."}</b></div><div><span>Commodities</span><b>${commoditiesAligned ? `Petróleo e minério apontam juntos para ${macro.brent.change1d >= 0 ? "cima" : "baixo"}.` : "Petróleo e minério divergem; Petrobras e Vale podem puxar o índice em sentidos diferentes."}</b></div><div><span>Continuação ou correção</span><b>${trendAligned ? "O movimento do dia acompanha o saldo de 5 pregões." : "O dia anda contra a tendência de 5 pregões; pode ser correção ou início de reversão."}</b></div><div><span>Distância do pivô</span><b>Ibovespa está ${Math.abs(pivotDistance).toFixed(2).replace(".", ",")}% ${pivotDistance >= 0 ? "acima" : "abaixo"} do pivô diário.</b></div>`;
  }

  function usEventWeight(event) {
    let score = event.importance === "high" ? 88 : event.importance === "medium" ? 62 : 35; const label = event.label || "";
    if (/Payroll|CPI|inflação|FOMC|decisão de juros|PIB/i.test(label)) score = Math.max(score, 94);
    else if (/seguro-desemprego|JOLTS|PPI|varejo/i.test(label)) score = Math.max(score, 72);
    else if (/petróleo|EIA/i.test(label)) score = Math.max(score, 66);
    else if (/Discurso|Treasury|leilão/i.test(label)) score = Math.max(score, 52);
    const level = score >= 85 ? "Muito alto" : score >= 65 ? "Alto" : score >= 45 ? "Médio" : "Baixo"; return { score, level };
  }

  function economicNumber(value) {
    if (value === null || value === undefined || value === "") return null; let raw = String(value).trim().replace(/[$€£\s]/g, ""); const suffix = raw.match(/[KMBT]$/i)?.[0]?.toUpperCase(); raw = raw.replace(/[KMBT%]$/i, ""); if (raw.includes(",") && !raw.includes(".")) raw = raw.replace(",", "."); else raw = raw.replace(/,/g, ""); const parsed = Number(raw); if (!Number.isFinite(parsed)) return null; const factors = { K: 1e3, M: 1e6, B: 1e9, T: 1e12 }; return parsed * (factors[suffix] || 1);
  }

  function usEventOutcome(event, weight) {
    const label = event.label || event.originalTitle || ""; const expectsNumericResult = !/Discurso|Speaks|speech|Minutes|feriado|holiday/i.test(label) && Boolean(event.forecast || event.previous || /CPI|PPI|Payroll|emprego|varejo|PIB|GDP|seguro-desemprego|Claims|estoques|Inventories|Auction|produção|confiança|ISM|PMI/i.test(label));
    if (!event.actual) { const releaseAt = new Date(event.dateTime).getTime(); if (expectsNumericResult && Number.isFinite(releaseAt) && Date.now() >= releaseAt) return { pending: true, tone: "pending", title: "Resultado aguardando atualização da fonte", score: weight.score, level: weight.level, reason: "O horário do evento já passou, mas o calendário público ainda não informou o valor divulgado. A tela continuará atualizando automaticamente." }; return null; } const actual = economicNumber(event.actual); const forecast = economicNumber(event.forecast); if (actual === null) return null;
    if (forecast === null) return { tone: "neutral", title: "Resultado divulgado · sem consenso comparável", score: weight.score, level: weight.level, reason: "O dado foi publicado, mas não há consenso numérico para classificar a surpresa." };
    const scale = Math.max(Math.abs(forecast), 1); const surprise = (actual - forecast) / scale; const magnitude = Math.abs(surprise); const resultScore = Math.min(100, weight.score + Math.round(Math.min(14, magnitude * 350)));
    if (magnitude < .0025) return { tone: "neutral", title: "Resultado em linha com o consenso", score: Math.max(30, resultScore - 8), level: "Neutro", reason: `Divulgado ${event.actual} ante consenso ${event.forecast}; diferença pequena para alterar a leitura isoladamente.` };
    if (/Payroll|emprego nos EUA|Nonfarm|salários/i.test(label)) return { tone: "neutral", title: "Resultado de leitura mista para a B3", score: resultScore, level: "Misto", reason: `Divulgado ${event.actual} ante consenso ${event.forecast}. Emprego muito forte pode sustentar atividade, mas também elevar juros americanos.` };
    const lowerIsFavorable = /CPI|PPI|inflação|preços|seguro-desemprego|Jobless Claims|estoques|Inventories|Stocks Change|Treasury|leilão|Auction/i.test(label); const favorable = lowerIsFavorable ? actual < forecast : actual > forecast; const tone = favorable ? "favorable" : "unfavorable";
    return { tone, title: `Resultado provavelmente ${favorable ? "favorável" : "desfavorável"} para a B3`, score: resultScore, level: resultScore >= 85 ? "Muito alto" : resultScore >= 65 ? "Alto" : resultScore >= 45 ? "Médio" : "Baixo", reason: `Divulgado ${event.actual} ante consenso ${event.forecast}. A leitura considera o tipo do indicador e o tamanho da surpresa.` };
  }

  function marketMinutes(now = new Date()) {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(now);
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return { weekday: values.weekday, minutes: Number(values.hour) * 60 + Number(values.minute) };
  }

  function renderTradeTimeline(now = new Date()) {
    const clock = marketMinutes(now); const businessDay = !["Sat", "Sun"].includes(clock.weekday); const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(now); const usToday = state.usEvents.filter((event) => event.localDate === today); const events = [...tradeEvents(now), ...usToday].sort((a, b) => a.time - b.time); const next = businessDay ? events.find((event) => event.time > clock.minutes) : null;
    const timeLabel = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
    const marketValue = (event) => {
      if (!state.overview || !businessDay || clock.minutes < event.time) return ""; const { indices: idx, macro } = state.overview; const quote = (item, digits = 0) => item ? `${number(item.current, digits)} <b class="${item.change1d >= 0 ? "positive" : "negative"}">${percent(item.change1d)}</b>` : "—"; const opened = (item, digits = 0) => item?.open > 0 ? `abertura ${number(item.open, digits)} · atual ${quote(item, digits)}` : `valor atual ${quote(item, digits)}`;
      if (event.id === "futures") return `<span class="event-market-values"><em>Referências após a abertura</em><span>Ibovespa ${quote(idx.ibov)}</span><span>USD/BRL ${quote(macro.usdbrl, 4)}</span></span>`;
      if (event.id === "stocks" || event.id === "preopen") return `<span class="event-market-values"><em>Mercado à vista</em><span>Ibovespa: ${opened(idx.ibov)}</span></span>`;
      if (event.id === "ny") return `<span class="event-market-values"><em>Mercados dos EUA</em><span>S&amp;P 500: ${opened(idx.spx)}</span><span>Nasdaq: ${opened(idx.nasdaq)}</span></span>`;
      if (event.id === "dollar" || event.id === "wdo-close") return `<span class="event-market-values"><em>Referência cambial</em><span>USD/BRL: ${quote(macro.usdbrl, 4)}</span></span>`;
      if (event.id === "close") return `<span class="event-market-values"><em>Referência do fechamento</em><span>Ibovespa: ${quote(idx.ibov)}</span></span>`; return "";
    };
    const usImpact = (event) => { if (event.country !== "US") return ""; const weight = usEventWeight(event); const outcome = usEventOutcome(event, weight); return `<span class="us-event-scenarios"><em class="importance ${event.importance}">EUA · importância ${event.importance === "high" ? "alta" : event.importance === "medium" ? "média" : "baixa"}${event.confirmed ? " · confirmado" : event.calendarType === "supplemental" ? " · agenda complementar" : " · recorrente"}</em><span class="event-weight"><b>Peso estimado da notícia na B3</b><strong>${weight.score}/100 · ${weight.level}</strong><i><em style="width:${weight.score}%"></em></i></span>${event.actual || event.forecast || event.previous ? `<span class="event-expectations">${event.actual ? `<b>Divulgado ${esc(event.actual)}</b>` : ""}<b>Consenso ${esc(event.forecast || "—")}</b><b>Anterior ${esc(event.previous || "—")}</b></span>` : ""}<span class="scenario-good"><b>Se vier favorável</b>${esc(event.good)}</span><span class="scenario-bad"><b>Se vier desfavorável</b>${esc(event.bad)}</span>${outcome ? `<span class="event-outcome ${outcome.tone}"><b>${outcome.pending ? "RESULTADO AGUARDANDO DADO" : "RESULTADO DIVULGADO"} · ${esc(outcome.title)}</b><strong>${outcome.pending ? "Peso potencial" : "Peso do resultado"} ${outcome.score}/100 · ${esc(outcome.level)}</strong><small>${esc(outcome.reason)}</small><i><em style="width:${outcome.score}%"></em></i></span>` : ""}<a href="${esc(event.sourceUrl)}" target="_blank" rel="noopener">Fonte: ${esc(event.source)} ↗</a></span>`; };
    $("#tradeTimeline").innerHTML = events.map((event) => `<div class="trade-event ${event.country === "US" ? "is-us-event" : ""} ${businessDay && clock.minutes >= event.time ? "is-past" : ""} ${next === event ? "is-next" : ""}"><time>${timeLabel(event.time)}</time><i class="${event.level}"></i><p><strong>${esc(event.country === "US" ? `EUA · ${event.label}` : event.label)}</strong><small>${esc(event.detail)}</small>${usImpact(event)}${marketValue(event)}</p></div>`).join("");

    let phase = "Mercado fechado"; let phaseText = "Use o período sem negociação para preparar níveis, cenários e limite de perda."; let tone = "neutral";
    if (businessDay && clock.minutes >= 535 && clock.minutes < 540) { phase = "Pré-abertura dos futuros"; phaseText = "Confira exterior, dólar e agenda antes do início de WIN e WDO."; tone = "attention"; }
    else if (businessDay && clock.minutes >= 540 && clock.minutes < 585) { phase = "Futuros em negociação"; phaseText = "WIN e WDO já negociam; ações ainda não abriram. O primeiro movimento pode não sobreviver à abertura do à vista."; tone = "active"; }
    else if (businessDay && clock.minutes >= 585 && clock.minutes < 600) { phase = "Pré-abertura das ações"; phaseText = "Observe preço teórico, volume e desequilíbrio do leilão sem antecipar uma entrada."; tone = "attention"; }
    else if (businessDay && clock.minutes >= 600 && clock.minutes < 615) { phase = "Abertura: volatilidade elevada"; phaseText = "Primeiros 15 minutos: espere estrutura, liquidez e confirmação do nível planejado."; tone = "attention"; }
    else if (businessDay && clock.minutes >= 615 && clock.minutes < 1075) { phase = "Pregão regular em andamento"; phaseText = "Valide tendência, gatilho, stop e retorno potencial antes de enviar a ordem."; tone = "active"; }
    else if (businessDay && clock.minutes >= 1075 && clock.minutes < 1080) { phase = "Call de fechamento"; phaseText = "Ações estão em leilão de fechamento; spreads e execução seguem dinâmica própria."; tone = "attention"; }
    else if (businessDay && clock.minutes >= 1080 && clock.minutes < 1110) { phase = "Ações encerradas; derivativos abertos"; phaseText = "WIN/WDO ainda podem negociar, mas a referência do mercado à vista já fechou."; tone = "active"; }
    $("#tradeNow").dataset.tone = tone; $("#tradePhase").textContent = phase; $("#tradePhaseText").textContent = phaseText;
    if (next) { $("#nextEventTime").textContent = timeLabel(next.time); $("#nextEventLabel").textContent = next.label; }
    else { $("#nextEventTime").textContent = "Próximo pregão"; $("#nextEventLabel").textContent = "Revise a agenda econômica antes da abertura"; }
  }

  async function loadUsEvents(force = false) {
    if (state.usEvents.length && !force) { renderUsEventsUpcoming(); renderTradeTimeline(); return state.usEvents; } if (state.usEventsPromise) return state.usEventsPromise; const url = force ? `/api/b3-us-events?scope=us-expanded-v1&live=${Date.now()}` : "/api/b3-us-events?scope=us-expanded-v1";
    state.usEventsPromise = apiJson(url).then((payload) => { state.usEvents = payload.items || []; renderUsEventsUpcoming(); renderTradeTimeline(); renderDayAgenda(); return state.usEvents; }).catch((error) => { $("#usEventsUpcoming").innerHTML = `<div class="chart-error"><strong>Agenda dos EUA indisponível.</strong><span>${esc(error.message)}</span></div>`; renderDayAgenda(); return []; }).finally(() => { state.usEventsPromise = null; }); return state.usEventsPromise;
  }

  function renderUsEventsUpcoming(now = new Date()) {
    const container = $("#usEventsUpcoming"); if (!container) return; const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(now); const upcoming = state.usEvents.filter((event) => event.localDate !== today && new Date(event.dateTime) >= now).slice(0, 8); if (!upcoming.length) { container.innerHTML = '<p class="source-note">Nenhum outro evento americano relevante encontrado nas próximas semanas.</p>'; return; }
    container.innerHTML = `<div class="section-subtitle"><span>Próximos eventos relevantes nos EUA</span><small>Horário de Brasília</small></div>${upcoming.map((event) => `<a href="${esc(event.sourceUrl)}" target="_blank" rel="noopener"><time>${new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(event.dateTime))}</time><span><b>${esc(event.label)}</b><small>Importância ${event.importance === "high" ? "alta" : event.importance === "medium" ? "média" : "baixa"} · ${event.actual ? `divulgado ${esc(event.actual)} · ` : ""}${event.forecast ? `consenso ${esc(event.forecast)} · ` : ""}${esc(event.source)}</small></span><i class="${event.importance}"></i></a>`).join("")}`;
  }

  function renderTradeContext() {
    if (!state.overview) return; const { indices: idx, macro } = state.overview; const levels = idx.ibov.levels; const abovePivot = levels ? idx.ibov.current >= levels.pivot : null;
    const score = (idx.ibov.change1d * 1.2) + (idx.spx.change1d * .7) + (idx.nasdaq.change1d * .5) - (macro.usdbrl.change1d * .6) + (macro.brent.change1d * .25);
    const badge = $("#tradeContextBadge"); const tone = score > .8 ? "positive" : score < -.8 ? "negative" : "neutral"; badge.className = `badge ${tone}`; badge.textContent = score > .8 ? "Contexto mais favorável à alta" : score < -.8 ? "Contexto mais favorável à baixa" : "Contexto misto";
    const items = [
      ["Ibovespa", percent(idx.ibov.change1d), idx.ibov.change1d],
      ["S&P 500", percent(idx.spx.change1d), idx.spx.change1d],
      ["Dólar/real", percent(macro.usdbrl.change1d), -macro.usdbrl.change1d],
      ["Petróleo Brent", percent(macro.brent.change1d), macro.brent.change1d]
    ];
    $("#tradeContext").innerHTML = `<div class="context-quotes">${items.map(([label, value, signal]) => `<span><small>${label}</small><strong class="${signal >= 0 ? "positive" : "negative"}">${value}</strong></span>`).join("")}</div>${levels ? `<div class="pivot-position"><span>Ibovespa está <b>${abovePivot ? "acima" : "abaixo"}</b> do pivô diário</span><strong>${number(levels.pivot, 0)}</strong><small>S1 ${number(levels.support1, 0)} · R1 ${number(levels.resistance1, 0)}</small></div>` : ""}<p class="source-note">Atualização automática com dados públicos; pode haver atraso e não substitui o book e o gráfico da corretora.</p>`; updateLiveTimestamps(); renderTradeTimeline();
  }

  function updateTradeChecklist() {
    const checks = $$('#tradeChecklist input[type="checkbox"]'); const done = checks.filter((input) => input.checked).length; $("#tradeCheckText").textContent = `${done} de ${checks.length} itens confirmados`; $("#tradeCheckBar").style.width = `${done / checks.length * 100}%`;
  }

  function calculateTradeRisk() {
    const capital = Number($("#riskCapital").value); const riskPercent = Number($("#riskPercent").value); const entry = Number($("#riskEntry").value); const stop = Number($("#riskStop").value); const output = $("#riskResult");
    if (!(capital > 0 && riskPercent > 0 && entry > 0 && stop > 0)) { output.innerHTML = "<span>Preencha entrada e stop para estimar a posição.</span>"; return; }
    const distance = Math.abs(entry - stop); if (!distance) { output.innerHTML = '<span class="negative">Entrada e stop precisam ser diferentes.</span>'; return; }
    const riskBudget = capital * riskPercent / 100; const byRisk = Math.floor(riskBudget / distance); const byCapital = Math.floor(capital / entry); const quantity = Math.max(0, Math.min(byRisk, byCapital)); const effectiveRisk = quantity * distance; const target = stop < entry ? entry + distance * 2 : entry - distance * 2;
    output.innerHTML = `<div><small>Risco planejado</small><strong>${money(riskBudget)}</strong></div><div><small>Quantidade máxima</small><strong>${number(quantity)} ações</strong></div><div><small>Risco estimado</small><strong>${money(effectiveRisk)}</strong></div><div><small>Alvo teórico de 2R</small><strong>${money(target)}</strong></div>`;
  }

  function initDayTrade() {
    renderTradeTimeline(); $$('#tradeChecklist input[type="checkbox"]').forEach((input) => input.addEventListener("change", updateTradeChecklist));
    $("#resetTradeChecklist").addEventListener("click", () => { $$('#tradeChecklist input[type="checkbox"]').forEach((input) => { input.checked = false; }); updateTradeChecklist(); });
    ["#riskCapital", "#riskPercent", "#riskEntry", "#riskStop"].forEach((selector) => $(selector).addEventListener("input", calculateTradeRisk)); updateTradeChecklist(); calculateTradeRisk();
  }

  async function loadNews(force = false) {
    $("#refreshNews").disabled = true;
    try { const payload = await apiJson(`/api/b3-news${force ? `?refresh=${Date.now()}` : ""}`); state.newsUpdatedAt = payload.updatedAt; state.newsTodayCount = payload.todayCount || 0; state.governmentNewsCount = payload.governmentCount || 0; const ordered = (payload.items || []).sort((a, b) => Number(b.isToday) - Number(a.isToday) || new Date(b.publishedAt) - new Date(a.publishedAt)); state.hourlyNews = (payload.hourlyItems || payload.items || []).sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)); state.governmentNews = ordered.filter((item) => item.governmentImpact).slice(0, 3); state.news = ordered.slice(0, 9); renderNews(); }
    catch (error) { const message = `<div class="panel-card"><strong>Notícias temporariamente indisponíveis.</strong><p class="source-note">${esc(error.message)}</p></div>`; $("#newsPreview").innerHTML = message; $("#governmentNews").innerHTML = message; $("#newsFull").innerHTML = message; } finally { $("#refreshNews").disabled = false; }
  }
  function newsFollowLinks(item, compact = false) {
    return `<span class="news-follow-links ${compact ? "compact" : ""}"><a href="${esc(item.link)}" target="_blank" rel="noopener">Ler na fonte</a>${item.videoUrl ? `<a href="${esc(item.videoUrl)}" target="_blank" rel="noopener">Procurar fala ou vídeo</a>` : ""}${item.coverageUrl ? `<a href="${esc(item.coverageUrl)}" target="_blank" rel="noopener">Outras coberturas</a>` : ""}</span>`;
  }

  function renderNews() {
    $("#newsPreview").innerHTML = state.news.slice(0, 3).map((item, index) => `<a class="news-mini" href="${esc(item.link)}" target="_blank" rel="noopener"><span class="news-number">0${index + 1}</span><span><strong>${esc(item.title)}</strong><small>${esc(item.source)} · ${esc(item.relativeDate)} · Day trade ${number(item.dayTradeScore || 0)}/100</small></span></a>`).join("");
    const card = (item, governmentCard = false) => `<article class="news-card ${item.intradayImpact ? "has-intraday-impact" : ""} ${governmentCard ? "government-news-card" : ""}"><span class="news-tag-row"><span><span class="news-tag">${esc(item.asset || "Mercado")}</span>${item.isToday ? '<span class="news-today">HOJE</span>' : ""}${item.governmentImpact ? '<span class="government-badge">GOVERNO</span>' : ""}</span>${item.fastMarketImpact ? '<span class="fast-impact"><i></i> Pode acelerar índice e dólar</span>' : item.intradayImpact ? '<span class="intraday-live"><i></i> Impacto no day trade · em tempo real</span>' : ""}</span><h3><a class="news-card-title" href="${esc(item.link)}" target="_blank" rel="noopener">${esc(item.title)}</a></h3><p>${esc(item.description || "Abra para ler a notícia completa no veículo responsável.")}</p><div class="news-impact-scores"><div><span>Impacto no day trade</span><b>${number(item.dayTradeScore || 0)}/100 · ${esc(item.dayTradeLevel || "Baixo")}</b><i><em style="width:${number(item.dayTradeScore || 0)}%"></em></i></div><div><span>Impacto em ${item.governmentImpact ? "índice e dólar" : esc(item.asset || "ação")}</span><b>${number(item.assetScore || 0)}/100 · ${esc(item.assetLevel || "Baixo")}</b><i><em style="width:${number(item.assetScore || 0)}%"></em></i></div></div><div class="news-score-note"><b>${esc(item.direction || "Direção incerta")}</b><span>${esc(item.scoreReason || "Pontuação estimada por atualidade e tipo de catalisador.")}</span></div><span class="news-meta"><span>${esc(item.source)}</span><span>${esc(item.relativeDate)}</span></span>${newsFollowLinks(item)}</article>`;
    $("#governmentNews").innerHTML = state.governmentNews.length ? state.governmentNews.map((item) => card(item, true)).join("") : '<div class="government-empty"><strong>Nenhuma manchete nova de governo com impacto direto identificada.</strong><span>O painel continuará verificando automaticamente a cada cinco minutos.</span></div>';
    $("#newsFull").innerHTML = state.news.map((item) => card(item)).join("");
    renderHourlyNews();
    if (state.newsUpdatedAt) $("#newsUpdatedAt").textContent = `Atualizado às ${new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date(state.newsUpdatedAt))} · ${state.newsTodayCount} de hoje · ${state.governmentNewsCount} sobre governo · automática a cada 5 min`;
  }

  function activateNewsView(view) {
    state.newsView = view === "hourly" ? "hourly" : "cards"; $$('[data-news-view]').forEach((button) => { const active = button.dataset.newsView === state.newsView; button.classList.toggle("is-active", active); button.setAttribute("aria-selected", String(active)); }); $("#newsCardsView").hidden = state.newsView !== "cards"; $("#newsHourlyView").hidden = state.newsView !== "hourly";
  }

  function renderHourlyNews() {
    const groups = new Map(); const hourParts = (value) => { const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hour12: false }).formatToParts(new Date(value)); return Object.fromEntries(parts.map((part) => [part.type, part.value])); };
    state.hourlyNews.forEach((item) => { const parts = hourParts(item.publishedAt); const key = `${parts.year}-${parts.month}-${parts.day}T${parts.hour}`; const list = groups.get(key) || []; list.push(item); groups.set(key, list); });
    if (!groups.size) { $("#hourlyNewsTable").innerHTML = '<div class="government-empty"><strong>Nenhuma notícia horária disponível.</strong><span>A consulta será refeita automaticamente em cinco minutos.</span></div>'; return; }
    const time = (value) => new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }).format(new Date(value)); const groupLabel = (key) => { const [date, hour] = key.split("T"); return `${dateBR(date)} · ${hour}h`; };
    $("#hourlyNewsTable").innerHTML = [...groups.entries()].map(([key, items]) => `<section class="hour-news-group"><div class="hour-news-heading"><strong>${groupLabel(key)}</strong><span>${items.length} ${items.length === 1 ? "notícia" : "notícias"}</span></div><div class="hour-news-row hour-news-head"><span>Horário</span><span>Tema</span><span>Notícia</span><span>Fonte</span><span>Impacto</span><span>Acompanhar</span></div>${items.map((item) => `<div class="hour-news-row"><time>${time(item.publishedAt)}</time><span><b>${item.governmentImpact ? "Governo" : esc(item.asset || "Mercado")}</b>${item.fastMarketImpact ? '<small class="negative">Movimento rápido</small>' : ""}</span><strong><a href="${esc(item.link)}" target="_blank" rel="noopener">${esc(item.title)}</a></strong><span>${esc(item.source)}</span><b class="${item.dayTradeScore >= 75 ? "negative" : "neutral"}">${number(item.dayTradeScore || 0)}/100</b>${newsFollowLinks(item, true)}</div>`).join("")}</section>`).join("");
    $("#hourlyNewsStatus").textContent = `${state.hourlyNews.length} notícias · ${groups.size} horários com publicação`;
  }

  function brokerQuote(asset) { return state.brokers?.quotes?.find((item) => item.asset === asset); }
  function brokerHistory(asset) { return state.brokers?.history?.find((item) => item.asset === asset); }

  async function loadBrokers(force = false) {
    if (state.brokers && !force) { renderBrokers(); return state.brokers; }
    if (state.brokersPromise) return state.brokersPromise;
    $("#brokerTable").innerHTML = '<div class="chart-loading">Buscando participantes e contratos…</div>';
    const request = apiJson(`/api/b3-brokers${force ? `?live=${Date.now()}` : ""}`); state.brokersPromise = Promise.all([request, ensureOverview()]).then(([payload]) => { state.brokers = payload; renderBrokers(); return payload; }).catch((error) => { $("#brokerTable").innerHTML = `<div class="chart-error"><strong>Dados de corretoras temporariamente indisponíveis.</strong><span>${esc(error.message)}</span></div>`; throw error; }).finally(() => { state.brokersPromise = null; }); return state.brokersPromise;
  }

  function renderBrokers() {
    if (!state.brokers) return; renderBrokerLiveSummary(); renderBrokerRanking(); renderBrokerPressure(); renderBrokerHistory();
    $("#brokersUpdated").textContent = `Atualizado às ${timeBR(state.brokers.updatedAt)} · preços atuais podem ter atraso`;
  }

  function renderBrokerLiveSummary() {
    const ibov = state.overview?.indices?.ibov; const dollar = state.overview?.macro?.usdbrl; const win = brokerQuote("WIN"); const wdo = brokerQuote("WDO");
    const cards = [
      { label: "Ibovespa agora", value: ibov ? number(ibov.current, 0) : "—", change: ibov?.change1d, note: ibov ? `Cotação ${timeBR(ibov.marketTime)}` : "Aguardando cotação" },
      { label: "Dólar agora", value: dollar ? `R$ ${number(dollar.current, 4)}` : "—", change: dollar?.change1d, note: dollar ? `Cotação ${timeBR(dollar.marketTime)}` : "Aguardando cotação" },
      { label: `${win?.symbol || state.brokers.symbols?.WIN || "WIN"} · volume D−1`, value: win ? number(win.volume) : "—", change: win?.changePercent, note: win ? `${dateBR(win.date)} · ${number(win.trades)} negócios` : "Fim de dia indisponível" },
      { label: `${wdo?.symbol || state.brokers.symbols?.WDO || "WDO"} · volume D−1`, value: wdo ? number(wdo.volume) : "—", change: wdo?.changePercent, note: wdo ? `${dateBR(wdo.date)} · ${number(wdo.trades)} negócios` : "Fim de dia indisponível" }
    ];
    $("#brokerLiveSummary").innerHTML = cards.map((item) => `<article><span>${esc(item.label)}</span><strong>${esc(item.value)}</strong>${Number.isFinite(item.change) ? `<b class="${item.change >= 0 ? "positive" : "negative"}">${percent(item.change)}</b>` : ""}<small>${esc(item.note)}</small></article>`).join("");
  }

  function renderBrokerRanking() {
    const rows = [...(state.brokers.brokers || [])].sort((a, b) => b.combinedScore - a.combinedScore);
    $("#brokerTable").innerHTML = `<div class="broker-row broker-head" role="row"><span>#</span><span>Instituição</span><span>Índice</span><span>Dólar</span><span>Combinado</span><span>O que observar</span></div>${rows.map((item, index) => `<div class="broker-row" role="row"><span>${String(index + 1).padStart(2, "0")}</span><span><b>${esc(item.name)}</b><small>${esc(item.profile)} · ${esc(item.focus)}</small></span><span><b>${number(item.indexScore)}/100</b><i><em style="width:${item.indexScore}%"></em></i></span><span><b>${number(item.dollarScore)}/100</b><i><em style="width:${item.dollarScore}%"></em></i></span><strong>${number(item.combinedScore)}/100</strong><p>${esc(item.watch)}</p></div>`).join("")}`;
  }

  function renderBrokerPressure() {
    if (!state.overview) return; const isWin = state.brokerContract === "WIN"; const market = isWin ? state.overview.indices?.ibov : state.overview.macro?.usdbrl; if (!market) return;
    const fromOpen = market.open > 0 ? (market.current / market.open - 1) * 100 : market.change1d; const signal = market.change1d * .65 + (market.change5d || 0) * .07 + fromOpen * .28; const strength = Math.round(Math.min(95, Math.max(5, 50 + signal * 24))); const direction = strength >= 58 ? "Pressão compradora estimada" : strength <= 42 ? "Pressão vendedora estimada" : "Pressão equilibrada"; const tone = strength >= 58 ? "positive" : strength <= 42 ? "negative" : "neutral";
    $("#brokerPressure").innerHTML = `<div class="broker-pressure-head"><div><span>${state.brokerContract} · proxy pela cotação atual</span><strong class="${tone}">${direction}</strong></div><b>${strength}/100</b></div><div class="broker-pressure-track"><i class="${tone}" style="width:${strength}%"></i></div><div class="broker-pressure-signals"><span>Variação no dia <b class="${market.change1d >= 0 ? "positive" : "negative"}">${percent(market.change1d)}</b></span><span>Desde a abertura <b class="${fromOpen >= 0 ? "positive" : "negative"}">${percent(fromOpen)}</b></span><span>Em 5 pregões <b class="${market.change5d >= 0 ? "positive" : "negative"}">${percent(market.change5d || 0)}</b></span></div>`;
    $("#brokerPressureUpdated").textContent = `Cotação ${timeBR(market.marketTime)}`;
  }

  function renderBrokerHistory() {
    $$('[data-broker-contract]').forEach((button) => button.classList.toggle("is-active", button.dataset.brokerContract === state.brokerContract)); const history = brokerHistory(state.brokerContract); const quote = brokerQuote(state.brokerContract);
    if (!history?.points?.length) { $("#brokerContractChart").innerHTML = '<div class="chart-error"><strong>Histórico diário indisponível.</strong><span>O ranking de participantes continua disponível.</span></div>'; $("#brokerDayTable").innerHTML = ""; return; }
    const series = { label: `${history.symbol} · ajuste`, color: state.brokerContract === "WIN" ? "#0a7a61" : "#2563eb", points: history.points.map((item) => ({ date: item.date, value: item.settlement })) }; renderLineChart($("#brokerContractChart"), [normalizeSeries(series, series.label, series.color)], `Histórico diário do ${history.symbol}`, { intraday: false, caption: "Ajuste normalizado em base 100 · um ponto por pregão", lineWidth: 1.5 });
    const rows = [...history.points].reverse(); $("#brokerDayTable").innerHTML = `<div class="broker-day-row broker-day-head" role="row"><span>Pregão</span><span>Ajuste</span><span>Variação</span><span>Volume</span><span>Negócios</span></div>${rows.map((item) => `<div class="broker-day-row" role="row"><span>${dateBR(item.date)}</span><strong>${number(item.settlement, state.brokerContract === "WDO" ? 1 : 0)}</strong><strong class="${item.changePercent >= 0 ? "positive" : "negative"}">${percent(item.changePercent)}</strong><strong>${number(item.volume)}</strong><span>${number(item.trades)}</span></div>`).join("")}`;
    $("#brokerContractUpdated").textContent = `${history.symbol} · ${rows.length} pregões · último ${dateBR(quote?.date || rows[0].date)}`;
  }

  let futuresRequest = null;
  async function loadFutures() {
    if (futuresRequest) return futuresRequest;
    futuresRequest = apiJson("/api/b3-futures").then((payload) => { $("#d1Futures").innerHTML = payload.contracts.map((item) => `<article class="d1-card"><div><span>${esc(item.asset)} · ${esc(item.symbol)}</span><small>${dateBR(item.date)} · contratos negociados</small></div><strong>${number(item.tradedContracts)}</strong><p>Ajuste ${number(item.settlement, 2)} <b class="${item.changePercent >= 0 ? "positive" : "negative"}">${percent(item.changePercent)}</b></p></article>`).join(""); const latest = payload.contracts.map((item) => item.date).sort().at(-1); const active = payload.symbols ? `${payload.symbols.WIN} · ${payload.symbols.WDO}` : "WIN · WDO"; $("#contractsUpdated").textContent = `Códigos vigentes: ${active} · negociados D−1: ${dateBR(latest)}`; return payload; }).catch((error) => { futuresRequest = null; $("#d1Futures").innerHTML = `<div class="chart-error"><strong>Fechamento D−1 indisponível.</strong><span>${esc(error.message)}</span></div>`; throw error; }); return futuresRequest;
  }

  function updateClock() {
    const now = new Date(); const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(now); const values = Object.fromEntries(parts.map((part) => [part.type, part.value])); const minutes = Number(values.hour) * 60 + Number(values.minute); const open = !["Sat", "Sun"].includes(values.weekday) && minutes >= 600 && minutes <= 1075;
    $("#marketStatus").textContent = open ? "Mercado em negociação" : "Mercado fechado"; $(".status-dot").classList.toggle("open", open); $("#marketClock").textContent = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(now); renderTradeTimeline(now); renderDayAgenda(now);
  }

  $("#refreshNews").addEventListener("click", () => loadNews(true));
  $$('[data-news-view]').forEach((button) => button.addEventListener("click", () => activateNewsView(button.dataset.newsView)));
  $$('[data-broker-contract]').forEach((button) => button.addEventListener("click", () => { state.brokerContract = button.dataset.brokerContract; renderBrokerPressure(); renderBrokerHistory(); }));
  initTicker(); renderCommodities(); renderIndices(); initDayTrade(); initDayAgenda(); initStrength(); initTabs(); updateClock(); setInterval(updateClock, 60000); setInterval(() => { if (!document.hidden) { ensureOverview(true).catch(() => {}); if (state.tab === "forca") { loadStrength(true).catch(() => {}); if (state.strengthView === "commodities") loadPremarket(true).catch(() => {}); } } }, 60000); setInterval(() => { if (!document.hidden) loadNews(true); }, 300000); setInterval(() => { if (!document.hidden && ["resumo", "daytrade"].includes(state.tab)) loadUsEvents(true).catch(() => {}); }, 900000);
  ensureOverview().catch((error) => { $("#quoteGrid").innerHTML = `<div class="panel-card" style="grid-column:1/-1"><strong>Cotações temporariamente indisponíveis.</strong><p class="source-note">${esc(error.message)}</p></div>`; $("#quotesUpdated").textContent = "Fonte indisponível"; }); loadNews();
})();
