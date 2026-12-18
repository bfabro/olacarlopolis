const MONTH_CODES = { 1: "F", 2: "G", 3: "H", 4: "J", 5: "K", 6: "M", 7: "N", 8: "Q", 9: "U", 10: "V", 11: "X", 12: "Z" };

function saoPauloDateParts(now) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return { year: Number(values.year), month: Number(values.month), day: Number(values.day), isoDate: `${values.year}-${values.month}-${values.day}` };
}

function addMonths(year, month, amount) {
  const date = new Date(Date.UTC(year, month - 1 + amount, 1));
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
}

function easterSunday(year) {
  const a = year % 19; const b = Math.floor(year / 100); const c = year % 100; const d = Math.floor(b / 4); const e = b % 4; const f = Math.floor((b + 8) / 25); const g = Math.floor((b - f + 1) / 3); const h = (19 * a + b - d - g + 15) % 30; const i = Math.floor(c / 4); const k = c % 4; const l = (32 + 2 * e + 2 * i - h - k) % 7; const m = Math.floor((a + 11 * h + 22 * l) / 451); const month = Math.floor((h + l - 7 * m + 114) / 31); const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

function dateOffset(date, days) {
  return new Date(date.getTime() + days * 864e5);
}

function isB3Holiday(year, month, day) {
  const fixed = new Set(["01-01", "04-21", "05-01", "09-07", "10-12", "11-02", "11-15", "11-20", "12-24", "12-25", "12-31"]);
  const key = `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  if (fixed.has(key)) return true;
  const current = new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10); const easter = easterSunday(year);
  return [-48, -47, -2, 60].some((offset) => dateOffset(easter, offset).toISOString().slice(0, 10) === current);
}

export function isTradingDay(year, month, day) {
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return ![0, 6].includes(weekday) && !isB3Holiday(year, month, day);
}

function firstTradingDay(year, month) {
  let day = 1;
  while (!isTradingDay(year, month, day)) day += 1;
  return day;
}

function nearestWednesdayTo15(year, month) {
  const weekday = new Date(Date.UTC(year, month - 1, 15)).getUTCDay();
  const distance = (3 - weekday + 7) % 7;
  return distance <= 3 ? 15 + distance : 15 - (7 - distance);
}

function winExpirationDay(year, month) {
  let day = nearestWednesdayTo15(year, month);
  while (!isTradingDay(year, month, day)) day += 1;
  return day;
}

function symbol(prefix, year, month) {
  return `${prefix}${MONTH_CODES[month]}${String(year).slice(-2)}`;
}

export function frontSymbols(now = new Date()) {
  const current = saoPauloDateParts(now);
  const wdoContract = current.day >= firstTradingDay(current.year, current.month) ? addMonths(current.year, current.month, 1) : { year: current.year, month: current.month };
  const wdoExpiryDay = firstTradingDay(wdoContract.year, wdoContract.month);

  let winContract;
  if (current.month % 2 === 0 && current.day <= winExpirationDay(current.year, current.month)) winContract = { year: current.year, month: current.month };
  else {
    let candidate = addMonths(current.year, current.month, 1);
    if (candidate.month % 2 !== 0) candidate = addMonths(candidate.year, candidate.month, 1);
    winContract = candidate;
  }
  const winExpiryDay = winExpirationDay(winContract.year, winContract.month);

  return {
    WIN: symbol("WIN", winContract.year, winContract.month),
    WDO: symbol("WDO", wdoContract.year, wdoContract.month),
    asOfDate: current.isoDate,
    expirations: {
      WIN: `${winContract.year}-${String(winContract.month).padStart(2, "0")}-${String(winExpiryDay).padStart(2, "0")}`,
      WDO: `${wdoContract.year}-${String(wdoContract.month).padStart(2, "0")}-${String(wdoExpiryDay).padStart(2, "0")}`
    },
    rule: "WDO: primeiro pregão do mês; WIN: quarta-feira mais próxima do dia 15 nos meses pares."
  };
}
