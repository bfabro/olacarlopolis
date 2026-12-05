import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const publicScript = readFileSync(new URL("../script.js", import.meta.url), "utf8");
const indexHtml = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const panelJs = readFileSync(new URL("../admin/painel.js", import.meta.url), "utf8");
const panelHtml = readFileSync(new URL("../admin/painel.html", import.meta.url), "utf8");

test("visitante recebe identificador anonimo persistente e sessao propria", () => {
  assert.match(publicScript, /const OLA_VISITOR_ID_KEY = "oc_visitor_id_v1"/);
  assert.match(publicScript, /localStorage\.setItem\(OLA_VISITOR_ID_KEY, visitorId\)/);
  assert.match(publicScript, /sessionStorage\.setItem\(OLA_SESSION_ID_KEY, sessionId\)/);
  assert.match(publicScript, /window\.getOlaVisitorIdentity = identidadeVisitanteAnonimo/);
});

test("acessos menu e cliques compartilham a mesma identidade", () => {
  assert.match(publicScript, /refDetalhado\.set\(\{[\s\S]*?\.\.\.identidadeVisitanteAnonimo\(\)/);
  assert.match(publicScript, /function origemCliqueAtual[\s\S]*?\.\.\.identidadeVisitanteAnonimo\(\)/);
  assert.match(indexHtml, /const identidade = window\.getOlaVisitorIdentity\?\.\(\) \|\| \{\}/);
  assert.match(indexHtml, /detalhesRef\.push\(\{[\s\S]*?\.\.\.identidade/);
});

test("relatorio calcula usuarios unicos recorrentes e jornada do Onde Comer", () => {
  assert.match(panelJs, /function buildAnonymousVisitorReport\(/);
  assert.match(panelJs, /uniqueVisitors: accessRows\.length/);
  assert.match(panelJs, /recurringVisitors: accessRows\.filter\(\(row\) => row\.accesses > 1\)\.length/);
  assert.match(panelJs, /whereEatCorrelated: rows\.filter\(\(row\) => row\.whereEatOpens > 0 && row\.whereEatInteractions > 0\)\.length/);
  assert.match(panelJs, /Usuários, recorrência e jornada/);
  assert.match(panelJs, /Mesmo visitante/);
});

test("publicacao renova os ativos do site e do painel", () => {
  assert.match(indexHtml, /script\.js\?v=893/);
  assert.match(indexHtml, /service-worker\.js\?v=1136/);
  assert.match(panelHtml, /painel\.css\?v=644/);
  assert.match(panelHtml, /painel\.js\?v=958/);
});
