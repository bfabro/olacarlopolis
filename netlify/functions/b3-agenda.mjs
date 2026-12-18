import { frontSymbols, isTradingDay } from "./_b3-contracts.mjs";

const HEADERS = { "access-control-allow-origin": "*", "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=900, stale-while-revalidate=1800", "x-content-type-options": "nosniff" };
const OPTIONS_CALENDAR_URL = "https://www.b3.com.br/pt_br/solucoes/plataformas/puma-trading-system/para-participantes-e-traders/calendario-de-negociacao/vencimentos/calendario-de-vencimentos-de-opcoes-sobre-acoes-e-indices/";
const STOCK_OPTIONS_URL = "https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/renda-variavel/opcoes-sobre-acoes.htm";
const WEEKLY_STOCK_OPTIONS_URL = "https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/renda-variavel/opcoes-semanais-sobre-acoes.htm";
const WEEKLY_IBOV_OPTIONS_URL = "https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/renda-variavel/opcoes-semanais-sobre-ibovespa.htm";

function saoPauloParts(now) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return { year: Number(values.year), month: Number(values.month), day: Number(values.day), iso: `${values.year}-${values.month}-${values.day}` };
}

function iso(year, month, day) { return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`; }
function monthShift(year, month, amount) { const date = new Date(Date.UTC(year, month - 1 + amount, 1)); return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 }; }
function previousTradingDay(year, month, day) { let date = new Date(Date.UTC(year, month - 1, day)); while (!isTradingDay(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate())) date = new Date(date.getTime() - 864e5); return date; }
function nextTradingDay(year, month, day) { let date = new Date(Date.UTC(year, month - 1, day)); while (!isTradingDay(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate())) date = new Date(date.getTime() + 864e5); return date; }
function dateIso(date) { return date.toISOString().slice(0, 10); }
function thirdFriday(year, month) { const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay(); return 1 + (5 - first + 7) % 7 + 14; }
function nearestWednesday(year, month) { const weekday = new Date(Date.UTC(year, month - 1, 15)).getUTCDay(); const distance = (3 - weekday + 7) % 7; return distance <= 3 ? 15 + distance : 15 - (7 - distance); }
function firstTradingDay(year, month) { let day = 1; while (!isTradingDay(year, month, day)) day += 1; return day; }

function event(date, type, title, detail, watch, importance, sourceUrl) {
  return { date, type, title, detail, watch, importance, timeLabel: "Pregão", timeSort: 600, sourceUrl };
}

export function buildAgenda(now = new Date(), monthsAhead = 5) {
  const today = saoPauloParts(now); const events = [];
  for (let offset = 0; offset <= monthsAhead; offset += 1) {
    const { year, month } = monthShift(today.year, today.month, offset);
    const stockMonthlyDate = dateIso(previousTradingDay(year, month, thirdFriday(year, month)));
    events.push(event(stockMonthlyDate, "stock-monthly", "Vencimento mensal de opções sobre ações, units, ETFs e BDRs", "Séries mensais vencem na terceira sexta-feira, antecipadas quando não houver sessão.", "Acompanhe volume, exercício automático, ações mais líquidas e o leilão de fechamento.", "high", OPTIONS_CALENDAR_URL));

    let cursor = new Date(Date.UTC(year, month - 1, 1)); const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
    while (cursor.getUTCDate() <= last && cursor.getUTCMonth() === month - 1) {
      const day = cursor.getUTCDate(); const weekday = cursor.getUTCDay(); const date = iso(year, month, day);
      if (weekday === 5 && isTradingDay(year, month, day) && date !== stockMonthlyDate) events.push(event(date, "stock-weekly", "Vencimento semanal de opções sobre ações e ETFs elegíveis", "Séries semanais vencem nas sextas-feiras que não coincidem com o vencimento mensal.", "Observe PETR4, VALE3, ITUB4, B3SA3, BOVA11 e demais ativos elegíveis com maior volume.", "medium", WEEKLY_STOCK_OPTIONS_URL));
      cursor = new Date(cursor.getTime() + 864e5);
    }

    const ibovMonthlyDate = dateIso(nextTradingDay(year, month, nearestWednesday(year, month)));
    events.push(event(ibovMonthlyDate, "ibov-monthly", "Vencimento mensal de opções sobre Ibovespa", "O vencimento mensal ocorre na quarta-feira mais próxima do dia 15, ajustado para sessão de negociação.", "Pode elevar o fluxo no índice futuro e nas ações de maior peso; confirme preço, volume e leilões.", "high", OPTIONS_CALENDAR_URL));

    cursor = new Date(Date.UTC(year, month - 1, 1));
    while (cursor.getUTCDate() <= last && cursor.getUTCMonth() === month - 1) {
      const day = cursor.getUTCDate(); const date = iso(year, month, day);
      if (isTradingDay(year, month, day) && date !== ibovMonthlyDate) events.push(event(date, "ibov-weekly", "Vencimento de opção semanal sobre Ibovespa", "A B3 disponibiliza vencimentos semanais de Ibovespa em sessões que não coincidem com o vencimento mensal.", "Observe WIN, grandes componentes do índice e eventuais concentrações perto do preço de exercício.", "medium", WEEKLY_IBOV_OPTIONS_URL));
      cursor = new Date(cursor.getTime() + 864e5);
    }

    if (month % 2 === 0) events.push(event(iso(year, month, firstTradingDay(year, month)), "ibrx50", "Vencimento de opções sobre IBrX-50", "Vencimento previsto no primeiro pregão dos meses pares.", "Pode afetar operações e hedges ligados ao índice IBrX-50.", "medium", OPTIONS_CALENDAR_URL));
  }

  const futures = frontSymbols(now);
  events.push(event(futures.expirations.WIN, "future", `Vencimento do ${futures.WIN} · mini-índice`, "Contrato vigente de mini-índice calculado pela regra de vencimento da B3.", "A rolagem pode deslocar liquidez para o contrato seguinte e alterar spreads.", "high", OPTIONS_CALENDAR_URL));
  events.push(event(futures.expirations.WDO, "future", `Vencimento do ${futures.WDO} · minidólar`, "Contrato vigente de minidólar calculado pela regra de vencimento da B3.", "Observe rolagem, formação do ajuste e migração de volume para o próximo código.", "high", OPTIONS_CALENDAR_URL));

  const unique = events.filter((item, index, array) => array.findIndex((other) => other.date === item.date && other.type === item.type) === index).sort((a, b) => a.date.localeCompare(b.date) || b.importance.localeCompare(a.importance));
  return { source: "Calendários e especificações da B3", updatedAt: new Date().toISOString(), today: today.iso, todayExpirations: unique.filter((item) => item.date === today.iso), nextExpirations: unique.filter((item) => item.date >= today.iso).slice(0, 24), sources: { calendar: OPTIONS_CALENDAR_URL, stockOptions: STOCK_OPTIONS_URL, weeklyStockOptions: WEEKLY_STOCK_OPTIONS_URL, weeklyIbovOptions: WEEKLY_IBOV_OPTIONS_URL } };
}

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: HEADERS, body: "" };
  if (event.httpMethod !== "GET") return { statusCode: 405, headers: HEADERS, body: JSON.stringify({ message: "Método não permitido." }) };
  return { statusCode: 200, headers: HEADERS, body: JSON.stringify(buildAgenda()) };
}
