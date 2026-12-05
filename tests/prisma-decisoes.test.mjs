import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../prisma-decisoes.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../prisma-decisoes.css", import.meta.url), "utf8");
const site = readFileSync(new URL("../script.js", import.meta.url), "utf8");
const panel = readFileSync(new URL("../admin/painel.js", import.meta.url), "utf8");
const panelHtml = readFileSync(new URL("../admin/painel.html", import.meta.url), "utf8");
const rules = JSON.parse(readFileSync(new URL("../database.rules.json", import.meta.url), "utf8"));

const context = { window: {}, globalThis: { crypto: { randomUUID: () => "test-uuid" } }, console };
vm.runInNewContext(source, context);
const core = context.window.__PRISMA_DECISOES_CORE__;

test("personagens preservam o mesmo rosto com caracteristicas diferentes", () => {
  assert.equal(core.characters.length, 3);
  assert.equal(new Set(core.characters.map((item) => item.name)).size, 1);
  assert.equal(new Set(core.characters.map((item) => item.id)).size, 3);
  assert.equal(new Set(core.characters.map((item) => item.trait)).size, 3);
  assert.match(css, /prisma-character-portrait/);
  assert.match(css, /hair-curly/);
  assert.match(css, /hair-short/);
  assert.match(css, /hair-long/);
});

test("tres prismas usam quantidade de lados para gerar possibilidades", () => {
  assert.equal(core.prisms.length, 3);
  assert.deepEqual(Array.from(core.prisms, (item) => item.facets), [4, 6, 8]);
  assert.match(source, /Array\.from\(\{ length: prism\.facets \}/);
  assert.match(source, /Mova a luz: o ponto de entrada altera os números/);
  assert.match(source, /pointermove/);
  assert.match(source, /touchmove/);
});

test("confirmacao permite assumir ou voltar e trocar o numero", () => {
  assert.match(source, /Essa vai ser sua decisão\?/);
  assert.match(source, /Está preparado para as consequências dela\?/);
  assert.match(source, /Não, escolher outro número/);
  assert.match(source, /Sim, eu assumo/);
});

test("motor possui blocos dificuldades e duas respostas com uma correta", () => {
  assert.equal(core.questionBlocks.length, 5);
  for (const block of core.questionBlocks) {
    for (const difficulty of ["facil", "media", "dificil"]) {
      assert.ok(block[difficulty].length >= 4);
      block[difficulty].forEach((question) => assert.equal(question.length, 3));
    }
  }
  assert.ok(core.scenes.length >= 8);
  assert.match(source, /state\.score \+= correct \? 1 : -1/);
  assert.match(source, /setTimeout\(\(\) => renderQuestion\(\)/);
});

test("nome e obrigatorio para historico e ranking", () => {
  assert.match(source, /O nome é obrigatório para salvar seu histórico e participar do ranking/);
  assert.match(source, /if \(name\.length < 2\)/);
  assert.match(source, /jogos\/prismaDecisoes/);
  assert.match(source, /\/sessions\/\$\{id\}\/\$\{state\.sessionId\}\/answers/);
  assert.match(source, /\/ranking\/\$\{id\}/);
});

test("admin master ativa ou pausa o jogo", () => {
  assert.match(panelHtml, /data-view="prismaDecisoesConfig"/);
  assert.match(panelHtml, /id="prismaDecisoesConfigActive"/);
  assert.match(panel, /jogos\/prismaDecisoes\/config/);
  assert.match(panel, /Somente o Admin Master pode alterar o Prisma das Decisões/);
  assert.match(rules.rules.jogos.prismaDecisoes.config[".write"], /role.*master/);
  assert.equal(rules.rules.jogos.prismaDecisoes.ranking[".write"], true);
  assert.equal(rules.rules.jogos.prismaDecisoes.sessions[".write"], true);
});

test("jogo aparece no hub e e carregado sob demanda", () => {
  assert.match(site, /Prisma das Decisões/);
  assert.match(site, /carregarPrismaDecisoes/);
  assert.match(site, /prisma-decisoes\.js\?v=1/);
  assert.match(site, /prisma-decisoes\.css\?v=1/);
  assert.match(site, /config\.ativo === false/);
});
