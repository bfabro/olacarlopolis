import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../prisma-decisoes.js", import.meta.url), "utf8");
const storySource = readFileSync(new URL("../prisma-historias.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../prisma-decisoes.css", import.meta.url), "utf8");
const site = readFileSync(new URL("../script.js", import.meta.url), "utf8");
const panel = readFileSync(new URL("../admin/painel.js", import.meta.url), "utf8");
const panelHtml = readFileSync(new URL("../admin/painel.html", import.meta.url), "utf8");
const rules = JSON.parse(readFileSync(new URL("../database.rules.json", import.meta.url), "utf8"));

const context = { window: {}, globalThis: { crypto: { randomUUID: () => "test-uuid" } }, console };
vm.runInNewContext(source, context);
const core = context.window.__PRISMA_DECISOES_CORE__;
const storyContext = { window: {} };
vm.runInNewContext(storySource, storyContext);
const story = storyContext.window.PRISMA_STORY_ENGINE;

test("cada personagem oferece tres perfis com caracteristicas diferentes", () => {
  assert.equal(core.characters.length, 6);
  assert.deepEqual(Array.from(core.characters.filter((item) => item.family === "caio"), (item) => item.name), ["Caio", "Caio", "Caio"]);
  assert.deepEqual(Array.from(core.characters.filter((item) => item.family === "lia"), (item) => item.name), ["Lia", "Lia", "Lia"]);
  assert.equal(new Set(core.characters.map((item) => item.id)).size, 6);
  assert.equal(new Set(core.characters.map((item) => item.trait)).size, 6);
  assert.ok(core.characters.every((item) => item.image && item.attributes.length === 3 && item.boosts));
  assert.match(css, /prisma-character-portrait/);
  assert.match(css, /prisma-character-families/);
  assert.match(source, /Escolha uma das 3 versões para começar/);
  assert.match(source, /images\/jogos\/prisma-personagens\/caio-estrategista\.png/);
  assert.match(source, /images\/jogos\/prisma-personagens\/lia-investigadora\.png/);
  assert.doesNotMatch(source, /data-continue-character/);
  assert.match(source, /setTimeout\(renderPrismPhase, 140\)/);
});

test("tres prismas usam quantidade de lados para gerar possibilidades", () => {
  assert.equal(core.prisms.length, 3);
  assert.deepEqual(Array.from(core.prisms, (item) => item.facets), [4, 6, 8]);
  assert.match(source, /Array\.from\(\{ length: prism\.facets \}/);
  assert.match(source, /Mova a luz: o ponto de entrada altera os números/);
  assert.match(source, /pointermove/);
  assert.match(source, /touchmove/);
  assert.match(source, /prisma-ray-choice-stage/);
  assert.match(source, /Cada raio carrega um número/);
  assert.match(css, /prisma-number-rays/);
  assert.match(source, /prisma-refraction-rays[\s\S]*Raios refratados com números/);
  assert.match(source, /--label-angle/);
  assert.match(css, /prisma-refraction-rays i b/);
});

test("mapa aberto permite caminhar e decidir fora da rota sugerida", () => {
  assert.ok(core.worldPlaces.length >= 7);
  assert.ok(core.worldObjectives.length >= 7);
  for (const place of ["mercado", "loterica", "padaria", "casa", "trabalho", "posto", "parque"]) assert.ok(core.worldEvents[place]?.length);
  assert.match(source, /function renderWorldMap/);
  assert.match(source, /requestAnimationFrame\(worldLoop\)/);
  assert.match(source, /WASD, setas ou controles na tela/);
  assert.match(source, /Sugestão atual — você pode ignorar/);
  assert.match(source, /followedObjective/);
  assert.match(source, /pending\.push/);
  assert.match(source, /transport: "carro"/);
  assert.match(css, /prisma-world-stage/);
  assert.match(css, /prisma-world-dpad/);
  assert.match(source, /function drawWorldRoad/);
  assert.match(source, /function drawWorldTree/);
  assert.match(source, /function drawParkedCar/);
  assert.match(source, /world\.moving\?Math\.sin/);
  assert.doesNotMatch(source, /world\.characterImage/);
});

test("confirmacao permite assumir ou voltar e trocar o numero", () => {
  assert.match(source, /Essa vai ser sua decisão\?/);
  assert.match(source, /Está preparado para as consequências dela\?/);
  assert.match(source, /Não, escolher outro número/);
  assert.match(source, /Sim, eu assumo/);
});

test("motor narrativo oferece centenas de problemas sem resposta perfeita", () => {
  for (const characterId of ["intuicao", "analise", "coragem"]) {
    const events = story.eventsFor(characterId);
    assert.ok(events.length >= 600);
    assert.equal(new Set(events.map((event) => event.id)).size, events.length);
    events.forEach((event) => assert.equal(event.choices.length, 2));
  }
  assert.notDeepEqual(story.eventsFor("intuicao").slice(16, 22).map((event) => event.id), story.eventsFor("analise").slice(16, 22).map((event) => event.id));
  assert.match(source, /Não existe resposta perfeita\. Existem valores, riscos e consequências/);
  assert.match(source, /state\.usedEventIds/);
});

test("nome e obrigatorio para historico e ranking", () => {
  assert.match(source, /O nome é obrigatório para salvar a história, seus desfechos e a posição no ranking/);
  assert.match(source, /if \(name\.length < 2\)/);
  assert.match(source, /jogos\/prismaDecisoes/);
  assert.match(source, /\/sessions\/\$\{id\}\/\$\{state\.sessionId\}\/decisions/);
  assert.match(source, /\/ranking\/\$\{id\}/);
});

test("mapa caminhos atributos e desfechos mudam com as decisoes", () => {
  assert.equal(story.routes.length, 4);
  assert.ok(Object.keys(story.locations).length >= 8);
  assert.match(source, /function renderStoryMap/);
  assert.match(source, /function chooseStoryPath/);
  assert.match(source, /function renderStoryOutcome/);
  assert.match(source, /function renderStoryEnding/);
  assert.match(source, /applyStoryEffects\(choice\.effects\)/);
  const empathetic = story.buildEnding("cidade", { empatia: 10, sabedoria: 1 });
  const wise = story.buildEnding("cidade", { empatia: 1, sabedoria: 10 });
  assert.notEqual(empathetic.title, wise.title);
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
  assert.match(site, /prisma-historias\.js\?v=2/);
  assert.match(site, /prisma-decisoes\.js\?v=5/);
  assert.match(site, /prisma-decisoes\.css\?v=5/);
  assert.match(site, /config\.ativo === false/);
});
