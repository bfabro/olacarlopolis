import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source = fs.readFileSync(new URL("../ola-pesca.js", import.meta.url), "utf8");
const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const site = fs.readFileSync(new URL("../script.js", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../ola-pesca.css", import.meta.url), "utf8");
const siteCss = fs.readFileSync(new URL("../style.css", import.meta.url), "utf8");
const panel = fs.readFileSync(new URL("../admin/painel.js", import.meta.url), "utf8");
const panelHtml = fs.readFileSync(new URL("../admin/painel.html", import.meta.url), "utf8");
const panelCss = fs.readFileSync(new URL("../admin/painel.css", import.meta.url), "utf8");
const serviceWorker = fs.readFileSync(new URL("../service-worker.js", import.meta.url), "utf8");
const netlify = fs.readFileSync(new URL("../netlify.toml", import.meta.url), "utf8");
const rules = JSON.parse(fs.readFileSync(new URL("../database.rules.json", import.meta.url), "utf8"));
class FakeImage {
  constructor() { this.complete = false; this.naturalWidth = 0; }
  set src(value) { this.currentSrc = value; }
  get src() { return this.currentSrc; }
}
const context = { window: {}, console, Date, Math, Image: FakeImage, setTimeout, clearTimeout, setInterval, clearInterval, performance: { now: () => 0 } };
vm.runInNewContext(source, context);
const core = context.window.OlaPescaCore;

test("CarloPesca integra mapa, controles e progresso na tela de Jogos", () => {
  assert.match(html, /script\.js\?v=888/);
  assert.match(html, /service-worker\.js\?v=1131/);
  assert.match(netlify, /for = "\/script\.js"[\s\S]*?max-age=0, must-revalidate/);
  assert.match(site, /ola-pesca\.css\?v=130/);
  assert.match(site, /ola-pesca\.js\?v=130/);
  assert.match(site, /CarloPesca/);
  assert.match(source, /CarloPesca/);
  assert.match(site, /btnJogarOlaPesca/);
  assert.match(site, /#ola-pesca/);
  assert.match(source, /data-dir="up"/);
  assert.match(source, /e\.code==="KeyA"/);
  assert.match(source, /localStorage\.setItem\(KEY/);
  assert.match(source, /jogos\/olaPesca\/users/);
  assert.match(css, /touch-action:none/);
});

test("v116 nomeia Neto Saad e o coloca no terceiro quadrado antes do píer", () => {
  const character = core.SHORE_FISHERS.find((fisher) => fisher.spriteSet === "carlopesca");
  assert.ok(character);
  assert.equal(character.name, "Neto Saad");
  assert.equal(character.fixedSpeech, "Eu peguei o Tucunare dourado de primeira! hahaha");
  assert.equal(core.GOLDEN_FISHER_HINTS.at(-1), character.fixedSpeech);
  assert.equal(character.x, 4.5 * 32);
  assert.equal(character.y, 10.5 * 32);
  assert.equal(character.hasRod, false);
  assert.equal(core.MAP[Math.floor(character.y / 32)][Math.floor(character.x / 32)], ".");
  assert.equal(character.x, (7.5 - 3) * 32);
  assert.equal(character.y, core.PLAYER_START.y);
  assert.match(source, /personagem-carlopesca-v112\.png/);
  assert.match(source, /drawCarloPescaFisherV110/);
  assert.match(source, /const height=82/);
  assert.match(source, /if\(p\.spriteSet!=="carlopesca"\)return drawShoreFisherV110/);
  assert.match(source, /holdingRod:false\}\);c\.restore\(\)\};/);
  assert.match(source, /carloPescaTalks/);
  assert.match(source, /\(\+count\|\|0\)>=3\?CARLOPESCA_GOLDEN_HINT/);
  assert.match(source, /140 metros para leste e depois 60 metros para o sul/);
  assert.match(core.TRIBUTARY_GUESTS[0].joke, /balança pediu demissão/i);
  assert.match(core.TRIBUTARY_GUESTS[1].joke, /pedindo a sobremesa/i);
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/personagem-carlopesca-v112.png", import.meta.url)), true);
});

test("v116 movimenta Neto Saad, Gordo e Felipe somente em terra e vira o corpo com o trajeto", () => {
  const saad = core.SHORE_FISHERS.find((fisher) => fisher.name === "Neto Saad");
  const saadPositions = Array.from({ length: 13 }, (_, index) => core.shoreFisherPositionV115(saad, index * 5000));
  assert.deepEqual({ x: saadPositions[0].x, y: saadPositions[0].y }, { x: 4.5 * 32, y: 10.5 * 32 });
  assert.ok(new Set(saadPositions.map(({ x, y }) => `${Math.round(x)},${Math.round(y)}`)).size > 5);
  assert.ok(saadPositions.every(({ x, y }) => core.MAP[Math.floor(y / 32)][Math.floor(x / 32)] === "."));
  assert.ok(saadPositions.some(({ horizontalFacing }) => horizontalFacing === "left"));
  assert.ok(saadPositions.some(({ horizontalFacing }) => horizontalFacing === "right"));

  for (const guest of core.TRIBUTARY_GUESTS) {
    const positions = Array.from({ length: 18 }, (_, index) => core.tributaryGuestMotionV115(guest, index * 1100));
    assert.ok(new Set(positions.map(({ x, y }) => `${Math.round(x)},${Math.round(y)}`)).size > 8);
    assert.ok(positions.every(({ x, y }) => ["I", "P"].includes(core.TRIBUTARY_MAP[Math.floor(y / 32)][Math.floor(x / 32)])));
    assert.ok(positions.every(({ horizontalFacing }) => ["left", "right"].includes(horizontalFacing)));
  }
  assert.match(source, /drawCarloPescaFisherV110\(c,\{facing:motion\.horizontalFacing\}\)/);
  assert.match(source, /drawReferenceFisherSpriteV69\(c,index,options\)/);
});

test("v116 reinicia as falas de Neto Saad em cada abertura e entrega a quinta frase", () => {
  assert.equal(core.netoSaadSpeechV116(1), "Eu peguei o Tucunare dourado de primeira! hahaha");
  assert.equal(core.netoSaadSpeechV116(2), "A dica é vir com o barco de cima para baixo para pegar o Tucunaré Dourado!");
  assert.equal(core.netoSaadSpeechV116(4), "A dica é vir com o barco de cima para baixo para pegar o Tucunaré Dourado!");
  assert.equal(core.netoSaadSpeechV116(5), "O Palmeiras não tem mundial!");
  assert.equal(core.netoSaadSpeechV116(6), "A dica é vir com o barco de cima para baixo para pegar o Tucunaré Dourado!");
  assert.match(source, /game\.netoSaadTalks=0;game\.netoSaadStartedAt=performance\.now\(\)/);
  assert.match(source, /const loopV116=loop;loop=function\(g,n\)/);
});

test("v117 cria a Ilha do Ponciano com saída pela Ilha do Churrasco", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.equal(core.PONCIANO_MAP.length, 20);
  assert.equal(core.PONCIANO_MAP[0].length, 32);
  assert.ok(["I", "H"].includes(core.PONCIANO_MAP[10][16]));
  assert.equal(core.PONCIANO_MAP[3][16], "W");
  assert.equal(core.PONCIANO_MAP[0][16], "W");
  assert.equal(core.TRIBUTARY_MAP[19][16], "W");
  assert.match(source, /g\.zone==="tributario"&&g\.player\.y>18\.25\*T/);
  assert.match(source, /g\.zone==="ponciano"&&g\.player\.y<\.55\*T/);
  assert.match(source, /Novo mapa: Ilha do Ponciano!/);
});

test("v117 povoa Ponciano e reserva raros e lendários diante do Barco de Pedra", () => {
  assert.ok(core.PONCIANO_CAPYBARAS.filter(item => item.kind === "land").length >= 4);
  assert.ok(core.PONCIANO_CAPYBARAS.filter(item => item.kind === "water").length >= 4);
  assert.equal(core.PONCIANO_CAPYBARAS.filter(item => item.special).length, 1);
  assert.ok(core.PONCIANO_FISHERS.length >= 4);
  for (let n = 0; n <= 18000; n += 1500) {
    const capybara = core.specialPoncianoCapybaraV117(n);
    assert.equal(core.PONCIANO_MAP[Math.floor(capybara.y / 32)][Math.floor(capybara.x / 32)], "W");
  }
  assert.equal(core.isPoncianoStoneBoatZoneV117({ x: core.PONCIANO_STONE_BOAT.zoneX, y: core.PONCIANO_STONE_BOAT.zoneY }), true);
  assert.deepEqual(Object.keys(core.PONCIANO_SPOTS.stoneBoat.table).sort(), ["cachara", "dourado_rio", "jau", "pintado", "tucunare_azulao", "tucunare_dourado", "tucunare_vermelho"].sort());
  assert.match(source, /legendary\?"LENDÁRIO":"RARO"/);
  assert.match(source, /drawPoncianoStoneBoatV117/);
  assert.match(source, /drawPoncianoSharkStatueV117/);
});

test("v117 permite fisgar a capivara de olho dourado e mostra sua bronca", () => {
  assert.match(source, /hitPoncianoCapybara/);
  assert.match(source, /A CAPIVARA PEGOU O ANZOL!/);
  assert.match(source, /Tome cuidado onde joga o anzol, porque na próxima eu vou arrebentar sua vara!/);
  assert.match(source, /capivara-brava-v117\.png/);
  assert.match(css, /\.pesca-capybara-catch/);
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/capivara-brava-v117.png", import.meta.url)), true);
});

test("v118 remodela Ponciano pela referência e usa os monumentos rasterizados", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  const landWidth = (row) => Array.from(core.PONCIANO_MAP[row]).filter(tile => tile !== "W").length;
  assert.equal(landWidth(4), 2);
  assert.ok(landWidth(9) > landWidth(14));
  assert.ok(landWidth(14) > landWidth(17));
  assert.equal(core.PONCIANO_MAP.join("").includes("H"), false);
  assert.notEqual(core.PONCIANO_MAP[Math.floor(core.PONCIANO_STONE_BOAT.y / 32)][Math.floor(core.PONCIANO_STONE_BOAT.x / 32)], "W");
  assert.notEqual(core.PONCIANO_MAP[Math.floor(core.PONCIANO_SHARK_STATUE.y / 32)][Math.floor(core.PONCIANO_SHARK_STATUE.x / 32)], "W");
  assert.match(source, /barco-pedra-ponciano-v118\.png/);
  assert.match(source, /estatua-tubarao-ponciano-v118\.png/);
  assert.match(source, /capivara-ponciano-v118\.png/);
  for (const asset of ["barco-pedra-ponciano-v118.png", "estatua-tubarao-ponciano-v118.png", "capivara-ponciano-v118.png"]) {
    assert.equal(fs.existsSync(new URL(`../images/jogos/ola-pesca/${asset}`, import.meta.url)), true);
  }
});

test("v118 melhora as capivaras e dá dicas do Barco de Pedra com novos personagens", () => {
  assert.equal(core.PONCIANO_FISHERS.length, 4);
  assert.equal(new Set(core.PONCIANO_FISHERS.map(fisher => fisher.name)).size, 4);
  assert.ok(core.PONCIANO_FISHERS.every(fisher => /barco de pedra/i.test(fisher.hint) && /milagros/i.test(fisher.hint)));
  assert.ok(core.PONCIANO_FISHERS.every(fisher => ["I", "H"].includes(core.PONCIANO_MAP[Math.floor(fisher.y)][Math.floor(fisher.x)])));
  assert.ok(core.PONCIANO_CAPYBARAS.filter(item => item.kind === "land").every(item => ["I", "H"].includes(core.PONCIANO_MAP[Math.floor(item.y)][Math.floor(item.x)])));
  assert.match(source, /nearestPoncianoFisherV118/);
  assert.match(source, /showPoncianoFisherSpeechV118/);
  assert.match(source, /drawPixelFisherV62\(c,\{facing,\.\.\.style,holdingRod:false\}\)/);
  assert.match(source, /Capivaras nadam ao redor da ilha/);
});

test("v119 libera a entrada da lancha e move o píer para a lateral oeste", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  for (let y = 0; y <= 4; y += 1) assert.equal(core.PONCIANO_MAP[y][16], "W");
  assert.ok(core.PONCIANO_DOCK.boatX / 32 < 7);
  assert.equal(core.PONCIANO_MAP[Math.floor(core.PONCIANO_DOCK.boatY / 32)][Math.floor(core.PONCIANO_DOCK.boatX / 32)], "W");
  assert.equal(core.PONCIANO_MAP[Math.floor(core.PONCIANO_DOCK.landY / 32)][Math.floor(core.PONCIANO_DOCK.landX / 32)], "P");
  assert.equal(core.PONCIANO_MAP.slice(0, 5).join("").includes("P"), false);
  assert.match(source, /buildPoncianoMapV119/);
});

test("v119 mantém quatro moradores exclusivos e mostra mãe e filhote nadando", () => {
  assert.equal(core.PONCIANO_FISHERS.length, 4);
  assert.deepEqual(Array.from(core.PONCIANO_FISHERS, fisher => fisher.identity).sort(), ["caue", "mara", "tiao", "zulmira"]);
  assert.ok(core.PONCIANO_FISHERS.every(fisher => ["I", "H"].includes(core.PONCIANO_MAP[Math.floor(fisher.y)][Math.floor(fisher.x)])));
  assert.match(source, /poncianoFisherStyleV120/);
  const baby = core.PONCIANO_CAPYBARAS.find(item => item.baby);
  const mother = core.PONCIANO_CAPYBARAS.find(item => item.id === baby.babyOf);
  assert.ok(baby && mother);
  for (const n of [0, 2500, 7000]) {
    const babyPosition = core.poncianoCapybaraPositionV117(baby, n);
    const motherPosition = core.poncianoCapybaraPositionV117(mother, n);
    assert.ok(Math.hypot(babyPosition.x - motherPosition.x, babyPosition.y - motherPosition.y) < 32);
    assert.equal(core.PONCIANO_MAP[Math.floor(babyPosition.y / 32)][Math.floor(babyPosition.x / 32)], "W");
  }
  assert.match(source, /drawSwimmingCapybaraHeadV120/);
});

test("v120 liga a ilha à lateral e mantém uma volta navegável até o lado sul", () => {
  assert.equal(core.PONCIANO_MAP[10][31], "I");
  assert.equal(core.PONCIANO_MAP[11][31], "I");
  assert.equal(core.PONCIANO_MAP[12][31], "I");
  const queue = [[16, 1]];
  const visited = new Set(["16,1"]);
  while (queue.length) {
    const [x, y] = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nextX = x + dx, nextY = y + dy, key = `${nextX},${nextY}`;
      if (core.PONCIANO_MAP[nextY]?.[nextX] !== "W" || visited.has(key)) continue;
      visited.add(key);
      queue.push([nextX, nextY]);
    }
  }
  assert.equal(visited.has("16,18"), true);
  assert.match(source, /buildPoncianoMapV120/);
  assert.match(source, /drawPoncianoPathsV118=function\(\)\{\}/);
});

test("v120 anima cabeças completas de capivara em rotas livres pela água", () => {
  for (const capybara of core.PONCIANO_CAPYBARAS.filter(item => item.kind === "water")) {
    for (let n = 0; n <= 60000; n += 1250) {
      const position = core.poncianoCapybaraPositionV117(capybara, n);
      assert.equal(core.PONCIANO_MAP[Math.floor(position.y / 32)]?.[Math.floor(position.x / 32)], "W", `${capybara.id} saiu da água`);
    }
  }
  assert.match(source, /PONCIANO_WATER_ROUTES_V120/);
  assert.match(source, /ellipse\(-2,-5,17,14/);
  assert.doesNotMatch(source.slice(source.indexOf("// v120:")), /drawImage\(image,820,50,650,610/);
});

test("v120 alinha o Barco de Pedra e evita a batalha que travava a capivara dourada", () => {
  assert.equal(core.PONCIANO_MAP[Math.floor(core.PONCIANO_STONE_BOAT.y / 32)][Math.floor(core.PONCIANO_STONE_BOAT.x / 32)], "I");
  assert.match(source, /c\.rotate\(-Math\.PI\/6\)/);
  assert.match(source, /const castV120=cast/);
  assert.match(source, /g\.mode="capybara-caught";showPoncianoCapybaraCatchV117\(g\)/);
  assert.match(source, /clearTimeout\(g\.waitTimer\);clearInterval\(g\.battleTimer\)/);
});

test("v121 deixa o Barco de Pedra frontal, nivelado e centralizado no bico", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.equal(core.PONCIANO_STONE_BOAT.x / 32, 15.5);
  assert.equal(core.PONCIANO_STONE_BOAT.y / 32, 16.4);
  const v121Source = source.slice(source.indexOf("// v121:"));
  assert.match(v121Source, /barco-pedra-ponciano-frontal-v121\.png/);
  assert.doesNotMatch(v121Source, /rotate\(/);
  assert.match(v121Source, /drawImage\(image,-43,-101,86,129\)/);
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/barco-pedra-ponciano-frontal-v121.png", import.meta.url)), true);
});

test("v121 usa quatro personagens cartoon inéditos no padrão visual da ponte", () => {
  const v121Source = source.slice(source.indexOf("// v121:"));
  assert.match(v121Source, /pescadores-ponciano-cartoon-v121\.png/);
  assert.match(v121Source, /sourceWidth=image\.naturalWidth\/4/);
  assert.deepEqual(Array.from(core.PONCIANO_FISHERS, fisher => fisher.identity).sort(), ["caue", "mara", "tiao", "zulmira"]);
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/pescadores-ponciano-cartoon-v121.png", import.meta.url)), true);
});

test("v122 retorna de Ponciano ao segundo mapa sem entrar novamente", () => {
  const messageElement = {
    textContent: "",
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    style: { removeProperty() {}, setProperty() {} }
  };
  const gameState = {
    zone: "ponciano",
    mode: "explore",
    player: { x: 16.5 * 32, y: 0.4 * 32, facing: "up", inBoat: true },
    root: { querySelector: () => messageElement },
    canvas: { height: 448 },
    school: null
  };
  core.returnToTributaryV117(gameState);
  assert.equal(gameState.zone, "tributario");
  assert.equal(gameState.player.y, 17.45 * 32);
  assert.equal(core.TRIBUTARY_MAP[Math.floor(gameState.player.y / 32)][Math.floor(gameState.player.x / 32)], "W");
  core.checkFishingMapTransition(gameState);
  assert.equal(gameState.zone, "tributario");
  gameState.poncianoTransitionLockUntil = -1;
  core.checkFishingMapTransition(gameState);
  assert.equal(gameState.zone, "tributario");
  clearTimeout(gameState.msgTimer);
  assert.match(source, /poncianoTransitionLockUntil=performance\.now\(\)\+1400/);
});

test("v2 amplia a represa e permite pesca livre, barco e arremesso carregado", () => {
  assert.equal(core.MAP.length, 20);
  assert.equal(core.MAP[0].length, 32);
  assert.match(source, /function waterDir/);
  assert.doesNotMatch(source, /ponto amarelo/i);
  assert.match(source, /g\.mode="charging"/);
  assert.match(source, /performance\.now\(\)-g\.chargeAt/);
  assert.match(source, /g\.player\.inBoat=true/);
  assert.match(source, /Meio da represa/);
});

test("v2 mostra imagens, local da fisgada, fechamento e ranking exclusivo", () => {
  assert.match(source, /peixes-sprites-v2\.png/);
  assert.match(source, /data-catch-close/);
  assert.match(source, /Por onde fisgou/);
  assert.match(source, /jogos\/olaPesca\/ranking/);
  assert.match(source, /data-panel="ranking"/);
  assert.match(css, /\.fish-sprite/);
  assert.match(css, /\.pesca-battle\{right:10px/);
  assert.match(source, /quadraticCurveTo/);
});

test("catálogo possui as 21 espécies incluindo Piranha, Pacu-CD e Mandi", () => {
  assert.equal(core.SPECIES.length, 21);
  assert.deepEqual(Array.from(core.SPECIES, item => item.id), ["lambari", "tilapia", "piau", "pacu", "traira", "curimbata", "carpa", "jundia", "pintado", "corvina", "tucunare", "tucunare_azulao", "tucunare_vermelho", "tucunare_dourado", "dourado_rio", "piracanjuba", "cachara", "jau", "piranha", "pacu_cd", "mandi"]);
  assert.equal(core.SPECIES.find(item => item.id === "tucunare").scientific, "Cichla kelberi");
  assert.equal(core.SPECIES.find(item => item.id === "tucunare_azulao").scientific, "Cichla piquiti");
  assert.equal(core.SPECIES.find(item => item.id === "tucunare_vermelho").scientific, "Cichla mirianae");
  assert.equal(core.SPECIES.find(item => item.id === "tucunare_dourado").scientific, "Cichla sp. aureus");
  for (const item of core.SPECIES) {
    assert.ok(item.maximoBiologicoReferencia >= item.maximoJogavel);
    assert.ok(item.maxW > item.minW);
  }
});

test("v123 adiciona o Mandi com biologia realista, arte própria e locais adequados", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  const mandi = core.SPECIES.find(item => item.id === "mandi");
  assert.ok(mandi);
  assert.equal(mandi.name, "Mandi");
  assert.equal(mandi.scientific, "Pimelodus maculatus");
  assert.equal(mandi.minL, 25);
  assert.equal(mandi.maxL, 45);
  assert.equal(mandi.maximoBiologicoReferencia, 51);
  assert.equal(mandi.maxW, 1.6);
  assert.ok(core.biologicalMaxWeight(mandi) >= 2.2 && core.biologicalMaxWeight(mandi) <= 2.5);
  assert.equal(mandi.image, "images/jogos/ola-pesca/mandi-v123.png");
  assert.ok(core.TRIBUTARY_SPOTS.river.table.mandi > 0);
  assert.ok(core.TRIBUTARY_SPOTS.current.table.mandi > 0);
  assert.ok(core.BRIDGE_SPOT.table.mandi > 0);
  assert.ok(core.PONCIANO_SPOTS.island.table.mandi > 0);
  assert.equal(core.PONCIANO_SPOTS.stoneBoat.table.mandi, undefined);
  assert.match(core.fishProfileFor("mandi").habitat, /fundos de rios/i);
  assert.match(core.fishProfileFor("mandi").curiosity, /espinhos/i);
  for (let seed = 1; seed <= 80; seed += 1) {
    const catchResult = core.generateFish(seed, { id: "teste_mandi", name: "Teste", bonus: 0, table: { mandi: 1 } }, 14);
    assert.equal(catchResult.speciesId, "mandi");
    assert.equal(core.validateFishDimensions(catchResult), true);
  }
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/mandi-v123.png", import.meta.url)), true);
});

test("v124 torna o Tucunaré Dourado muito raro e mais difícil diante do Barco de Pedra", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  const table = core.PONCIANO_SPOTS.stoneBoat.table;
  const goldenWeight = table.tucunare_dourado;
  const totalWeight = Object.values(table).reduce((sum, weight) => sum + weight, 0);
  assert.ok(goldenWeight > 0);
  assert.ok(Object.entries(table).filter(([id]) => id !== "tucunare_dourado").every(([, weight]) => weight > goldenWeight));
  assert.ok(goldenWeight / totalWeight < 0.006);
  assert.ok(goldenWeight / totalWeight > 0.004);
  assert.match(source, /PONCIANO_SPOTS\.stoneBoat\.table\.tucunare_dourado=\.45/);
  assert.match(source, /g\.battle\.need\+=4/);
  assert.match(source, /g\.battle\.tension=Math\.min\(92,g\.battle\.tension\+10\)/);
  assert.match(source, /O DOURADO ESTÁ LUTANDO COM FORÇA TOTAL!/);
});

test("v125 protege as bordas de Ponciano e mantém a saída navegável", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.equal(core.PONCIANO_SAFE_CAST_INSET_V125, 2);
  assert.equal(core.PONCIANO_MAP[0][16], "W");
  for (let y = 1; y < core.PONCIANO_MAP.length; y += 1) {
    assert.equal(core.PONCIANO_MAP[y][0], "I");
    assert.equal(core.PONCIANO_MAP[y][31], "I");
  }
  assert.ok(Array.from(core.PONCIANO_MAP[19]).every(tile => tile === "I"));
  const target = core.castTarget(
    { zone: "ponciano", player: { x: 2.5 * 32, y: 4.5 * 32 } },
    { dir: "left" },
    1
  );
  assert.ok(target.x >= core.PONCIANO_SAFE_CAST_INSET_V125 * 32);
  assert.match(source, /reinforcePoncianoEdgesV125\(\)/);
});

test("v125 toca quero-quero a cada minuto e insiste no nome até haver cadastro real", () => {
  assert.equal(core.QUERO_QUERO_INTERVAL_V125, 60000);
  assert.match(source, /g\.zone==="ponciano"\)playQueroQueroV125\(\)/);
  assert.match(source, /clearInterval\(game\.queroQueroTimer\)/);
  assert.match(source, /const name=playerName\(true\);if\(!name\|\|!window\.firebase\?\.database\)return/);
  assert.match(source, /if\(!hasSavedFishingNameV125\(\)\)setTimeout/);
  assert.match(source, /Digite seu nome para salvar no Ranking do CarloPesca/);
});

test("v126 amplia a margem do Barco de Pedra e restaura a pesca à frente", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  for (let x = 13; x <= 18; x += 1) assert.equal(core.PONCIANO_MAP[17][x], "I");
  assert.equal(core.PONCIANO_MAP[18][15], "W");
  const target = core.castTarget(
    { zone: "ponciano", player: { x: 15.5 * 32, y: 17.5 * 32 } },
    { dir: "down" },
    .5
  );
  assert.equal(target.steps, 1);
  assert.equal(target.y, 18.5 * 32);
  assert.equal(core.isPoncianoStoneBoatZoneV117(target), true);
});

test("v126 adiciona um casal de quero-queros que caminha e voa e prolonga o canto", () => {
  assert.equal(core.PONCIANO_QUERO_QUEROS_V126.length, 2);
  assert.equal(core.PONCIANO_QUERO_QUERO_CYCLE_V126, 28000);
  for (const bird of core.PONCIANO_QUERO_QUEROS_V126) {
    const positions = Array.from({ length: 57 }, (_, index) => core.poncianoQueroQueroPositionV126(bird, index * 500));
    assert.ok(positions.some(position => position.flying));
    assert.ok(positions.some(position => !position.flying));
    for (const position of positions.filter(position => !position.flying)) {
      assert.equal(core.PONCIANO_MAP[Math.floor(position.y / 32)][Math.floor(position.x / 32)], "I");
    }
  }
  assert.match(source, /const calls=\[0,\.13,\.34,\.5,1\.08,1\.23,1\.43,2\.12,2\.29,2\.51,3\.18,3\.36,3\.58\]/);
  assert.match(source, /drawPoncianoQueroQueroV126/);
});

test("v127 reduz os quero-queros e torna o Barco de Pedra informativo", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.match(source, /c\.scale\(side\*\.58,\.58\)/);
  assert.match(core.STONE_BOAT_STORY_V127, /Barco Nossa Senhora dos Navegantes/);
  assert.match(core.STONE_BOAT_STORY_V127, /protetora dos pescadores e navegantes/);
  assert.equal(core.nearPoncianoStoneBoatV127({
    zone: "ponciano",
    mode: "explore",
    player: { x: core.PONCIANO_STONE_BOAT.x, y: core.PONCIANO_STONE_BOAT.y + 20, inBoat: false }
  }), true);
  assert.equal(core.nearPoncianoStoneBoatV127({
    zone: "ponciano",
    mode: "explore",
    player: { x: core.PONCIANO_STONE_BOAT.x, y: core.PONCIANO_STONE_BOAT.y + 20, inBoat: true }
  }), false);
  assert.match(source, /A PARA CONHECER A HISTÓRIA/);
  assert.match(source, /if\(nearPoncianoStoneBoatV127\(g\)\)\{showPoncianoStoneBoatStoryV127\(g\);return\}/);
  assert.match(css, /\.pesca-stone-boat-story/);
});

test("v128 repete a história, posiciona o personagem na proa e impede atravessar o barco", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  const game = { zone: "ponciano", mode: "explore", player: { inBoat: false } };
  assert.equal(core.poncianoStoneBoatCollisionV128(game, core.PONCIANO_STONE_BOAT.x, core.PONCIANO_STONE_BOAT.y), true);
  assert.equal(core.poncianoStoneBoatCollisionV128(game, core.PONCIANO_STONE_BOAT.x + 100, core.PONCIANO_STONE_BOAT.y), false);
  assert.equal(core.poncianoStoneBoatCollisionV128({ ...game, mode: "monument-story" }, core.PONCIANO_STONE_BOAT.x, core.PONCIANO_STONE_BOAT.y), false);
  assert.match(source, /g\.stoneBoatReturnPosition=\{x:g\.player\.x,y:g\.player\.y,facing:g\.player\.facing\}/);
  assert.match(source, /y:PONCIANO_STONE_BOAT\.y\+T\*\.72,facing:"down"/);
  assert.match(source, /Object\.assign\(g\.player,g\.stoneBoatReturnPosition\)/);
  assert.doesNotMatch(source, /stoneBoatStorySeen/);
});

test("v128 movimenta o personagem pelo toque contínuo diretamente no mapa", () => {
  assert.match(source, /function bindCanvasTouchMovementV128/);
  assert.match(source, /canvas\.addEventListener\("pointerdown"/);
  assert.match(source, /canvas\.addEventListener\("pointermove"/);
  assert.match(source, /"pointerup","pointercancel","lostpointercapture"/);
  assert.match(source, /event\.pointerType==="mouse"/);
  assert.match(source, /g\.keys\.left=dx<-dead/);
  assert.match(source, /g\.keys\.down=dy>dead/);
  assert.match(css, /\.pesca-stage canvas\{touch-action:none\}/);
});

test("v129 marca os monumentos e explica a identidade do tubarão", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.match(source, /function drawPoncianoMonumentMarkerV129/);
  assert.match(source, /c\.fillStyle="#ffda5f"/);
  assert.match(source, /if\(nearPoncianoStoneBoatV127\(g\)\)drawPoncianoMonumentMarkerV129\(c,PONCIANO_STONE_BOAT\.x,PONCIANO_STONE_BOAT\.y-3\.42\*T\)/);
  assert.match(source, /if\(nearPoncianoSharkV129\(g\)\)drawPoncianoMonumentMarkerV129\(c,PONCIANO_SHARK_STATUE\.x,PONCIANO_SHARK_STATUE\.y-1\.55\*T\)/);
  assert.match(core.SHARK_STORY_V129, /Clube Tubarão da Ilha/);
  assert.match(core.SHARK_STORY_V129, /arena de rodeios/);
  assert.equal(core.nearPoncianoSharkV129({
    zone: "ponciano",
    mode: "explore",
    player: { x: core.PONCIANO_SHARK_STATUE.x, y: core.PONCIANO_SHARK_STATUE.y + 18, inBoat: false }
  }), true);
  assert.match(source, /A PARA CONHECER O MOTIVO/);
  assert.match(source, /data-shark-story/);
});

test("v130 mostra marcadores somente por proximidade e usa as fotos reais nas janelas", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.match(source, /c\.strokeStyle="#ffda5f";c\.lineWidth=2/);
  assert.match(source, /c\.arc\(x,y,9,0,Math\.PI\*2\)/);
  assert.match(source, /c\.fillText\("A",x,y\+3\)/);
  assert.match(source, /barco-nossa-senhora-real-v130\.png/);
  assert.match(source, /tubarao-ilha-real-v130\.png/);
  assert.match(css, /\.pesca-monument-photo/);
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/barco-nossa-senhora-real-v130.png", import.meta.url)), true);
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/tubarao-ilha-real-v130.png", import.meta.url)), true);
});

test("v14 mantém o Dourado na pedra pequena no canto inferior direito", () => {
  const golden = core.SPECIES.find(item => item.id === "tucunare_dourado");
  assert.ok(golden);
  assert.equal(golden.image, "images/jogos/ola-pesca/tucunare-dourado-v13.png");
  assert.ok(golden.minL >= 45 && golden.maxL >= 95);
  assert.ok(golden.minW >= 3 && golden.maxW >= 14);
  assert.equal(core.SPOTS.some(spot => Object.hasOwn(spot.table, "tucunare_dourado")), false);
  assert.equal(core.isGoldenZone({ x: core.GOLDEN_ROCK.x, y: core.GOLDEN_ROCK.y }), true);
  assert.equal(core.isGoldenZone({ x: core.GOLDEN_ROCK.x - core.GOLDEN_ROCK.zoneRadius - 1, y: core.GOLDEN_ROCK.y }), false);
  assert.equal(core.GOLDEN_ROCK.chance, 0.003);
  assert.ok(core.GOLDEN_ROCK.x > 26 * 32);
  assert.ok(core.GOLDEN_ROCK.y > 16 * 32);
  assert.equal(core.GOLDEN_ROCK.radius, 20);
  assert.deepEqual({ ...core.emptyProgress().player }, { ...core.PLAYER_START });
  assert.match(source, /game\.player=\{\.\.\.PLAYER_START\}/);
  assert.match(source, /Math\.hypot\(x-SNAG\.x,y-SNAG\.y\)<SNAG\.radius\+14/);
  assert.match(source, /rarity:"LENDÁRIO",trophyClass:"MONSTRO"/);
  assert.doesNotMatch(source, /strokeText\("PEDRA DOURADA"|fillText\("PEDRA DOURADA"/);
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/tucunare-dourado-v13.png", import.meta.url)), true);
});

test("v15 amplia o píer e oferece duas lanchas com espécies favorecidas diferentes", () => {
  assert.equal(Array.from(core.MAP[10]).filter(tile => tile === "P").length, 6);
  assert.deepEqual(Array.from(core.BOATS, item => item.id), ["branca", "preta"]);
  const white = core.boatFishingTable("branca");
  const black = core.boatFishingTable("preta");
  assert.ok(white.carpa > (black.carpa || 0));
  assert.ok(black.pintado > (white.pintado || 0));
  assert.ok(black.tucunare_azulao > (white.tucunare_azulao || 0));
  assert.match(source, /function nearBoatOption/);
  assert.match(source, /g\.player\.boatId=option\.id/);
  assert.match(source, /Cada uma favorece espécies diferentes/);
});

test("v15 anima pescadores de margem e exibe somente logos financeiras sincronizadas", () => {
  assert.equal(core.SHORE_FISHERS.length, 7);
  assert.match(source, /function drawShoreFisher/);
  assert.match(source, /cycle>10100&&cycle<11150/);
  assert.match(source, /jogos\/olaPesca\/sponsors/);
  assert.match(source, /function drawSponsors/);
  assert.deepEqual(
    Array.from(core.normalizeFishingSponsors({ a: { name: "Loja A", image: "a.png", updatedAt: 2 }, b: { name: "", image: "b.png" } }), item => item.id),
    ["a"]
  );
  assert.match(panel, /function syncFishingSponsors/);
  assert.match(panel, /financePaymentStatusForMonth\(client, monthKey\) === "pago"/);
  assert.match(panel, /"jogos\/olaPesca\/sponsors"/);
  assert.equal(rules.rules.jogos[".read"], true);
  assert.match(rules.rules.jogos.olaPesca.sponsors[".write"], /role.*master.*role.*admin/);
  assert.equal(rules.rules.jogos.olaPesca.ranking[".write"], true);
  assert.equal(rules.rules.jogos.olaPesca.users[".write"], true);
  assert.equal(rules.rules.jogos.olaPesca.goldenHall[".write"], true);
});

test("v16 mostra o peixe pendurado antes de abrir a ficha da captura", () => {
  assert.match(source, /g\.mode="landing"/);
  assert.match(source, /function drawLandedFish/);
  assert.match(source, /Olha o peixe pendurado na vara/);
  assert.match(source, /g\.landingTimer=setTimeout/);
  assert.match(source, /g\.mode="caught";showCatch\(g,captured\)/);
  assert.match(source, /showCatch\(g,captured\)\},3000/);
});

test("v16 mantém um casal de tucunarés em movimento e exige acerto preciso", () => {
  const gameState = { tucunareCouple: { startedAt: 0, speciesId: "tucunare_azulao", hiddenIndex: null } };
  const start = core.tucunareCouplePositions(gameState, 0);
  const moved = core.tucunareCouplePositions(gameState, 1000);
  assert.equal(start.length, 2);
  assert.ok(Math.hypot(start[0].x - moved[0].x, start[0].y - moved[0].y) > 10);
  assert.equal(core.tucunareCoupleHit(gameState, { x: start[0].x, y: start[0].y }, 0)?.index, 0);
  assert.equal(core.tucunareCoupleHit(gameState, { x: start[0].x + core.TUCUNARE_COUPLE_HIT_RADIUS + 5, y: start[0].y }, 0), null);
  assert.ok(core.TUCUNARE_COUPLE_HIT_RADIUS <= 20);
  for (let elapsed = 0; elapsed <= 180000; elapsed += 250) {
    for (const fish of core.tucunareCouplePositions(gameState, elapsed)) {
      assert.equal(core.MAP[Math.floor(fish.y / 32)]?.[Math.floor(fish.x / 32)], "W", `sombra fora da água em ${elapsed} ms`);
    }
  }
  assert.match(source, /g\.cast\.hitTucunareCouple=true/);
  assert.match(source, /g\.cast\.schoolSpeciesId=g\.tucunareCouple\.speciesId/);
  assert.match(source, /clearTimeout\(g\.waitTimer\)/);
  assert.match(source, /drawTucunareCouple/);
});

test("v16 impede rolagem horizontal nos recordes pessoais", () => {
  assert.match(css, /\.pesca-drawer,\.pesca-drawer>section,\.pesca-record-list\{max-width:100%;overflow-x:hidden\}/);
  assert.match(css, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css, /\.pesca-record-list article,\.pesca-record-list article>\*\{min-width:0\}/);
  assert.match(css, /@media\(max-width:600px\)\{\.pesca-record-list\{grid-template-columns:1fr\}/);
});

test("v17 mantém o píer ampliado dentro da água e a outra lancha estacionada", () => {
  assert.equal(core.MAP[10].slice(7, 13), "PPPPPP");
  assert.notEqual(core.MAP[10][6], "P");
  assert.deepEqual({ ...core.PLAYER_START }, { x: 7.5 * 32, y: 10.5 * 32, facing: "right", inBoat: false });
  assert.match(source, /const drawMapV17=drawMap/);
  assert.match(source, /BOATS\.filter\(item=>item\.id!==selected\.id\)/);
});

test("v17 posiciona as linhas dos pescadores na água e as logos na borda verde", () => {
  for (const fisher of core.SHORE_FISHERS) {
    assert.equal(core.MAP[Math.floor(fisher.waterY / 32)]?.[Math.floor(fisher.waterX / 32)], "W");
  }
  for (const slot of core.SPONSOR_SLOTS) {
    assert.equal(core.MAP[Math.floor(slot.y / 32)]?.[Math.floor(slot.x / 32)], "T");
  }
  assert.match(source, /waterX=p\.waterX-p\.x,waterY=p\.waterY-p\.y/);
  assert.match(source, /SPONSOR_CACHE_KEY="ola_pesca_sponsors_v1"/);
  assert.match(source, /sponsors\.json\?ts=\$\{Date\.now\(\)\}/);
  assert.match(panel, /function fishingSponsorPaymentCurrent/);
  assert.match(panel, /await syncFishingSponsors\(\)/);
});

test("v17 converte força em até 100 metros e anima o voo da boia", () => {
  const player = { x: 7.5 * 32, y: 10.5 * 32, facing: "right", inBoat: false };
  assert.equal(core.castTarget({ player }, { dir: "right" }, 0.25).meters, 25);
  assert.equal(core.castTarget({ player }, { dir: "right" }, 0.5).meters, 50);
  assert.equal(core.castTarget({ player }, { dir: "right" }, 1).meters, 100);
  assert.equal(core.CAST_FLIGHT_DURATION, 1100);
  assert.match(source, /g\.mode="casting"/);
  assert.match(source, /function drawCastFlight/);
  assert.match(source, /Math\.sin\(progress\*Math\.PI\)\*82/);
  assert.match(source, /splashSound\(1\.1\)/);
});

test("v18 reposiciona a barra quando o pescador está na parte inferior", () => {
  assert.match(source, /function positionBattlePanel/);
  assert.match(source, /playerScreenY>g\.canvas\.height\*\.56/);
  assert.match(source, /classList\.toggle\("battle-top"/);
  assert.match(css, /\.pesca-battle\.battle-top\{top:10px;bottom:auto\}/);
});

test("v23 mantém uma imagem fixa por cliente e preserva suas imagens na modal", () => {
  const sponsors = core.normalizeFishingSponsors({
    loja: { name: "Loja", description: "Descrição breve", image: "logo.png", images: ["produto-a.png", "produto-b.png", "produto-a.png"] }
  });
  assert.deepEqual(Array.from(sponsors[0].images), ["logo.png", "produto-a.png", "produto-b.png"]);
  assert.equal(sponsors[0].description, "Descrição breve");
  assert.match(source, /function sponsorForSlot/);
  assert.doesNotMatch(source, /Math\.floor\(n\/7000\)%sources\.length/);
  assert.match(source, /function showSponsorThanks/);
  assert.match(source, /Conheça/);
  assert.match(source, /pesca-sponsor-description/);
  assert.match(source, /loading="lazy"/);
  assert.match(panel, /description: String\(client\.descricaoCurta \|\| client\.shortDescription/);
  assert.match(panel, /images: storyClientImages\(client\)\.slice\(0, 12\)/);
});

test("v23 distribui 20 anúncios e troca rodadas sem repetir antes de todos passarem", () => {
  assert.equal(core.SPONSOR_SLOTS.length, 20);
  assert.equal(core.SPONSOR_SLOTS.filter(slot => slot.x < 32).length, 5);
  assert.equal(core.SPONSOR_SLOTS.filter(slot => slot.x >= 31 * 32).length, 5);
  assert.equal(core.SPONSOR_SLOTS.filter(slot => slot.y < 32).length, 5);
  assert.equal(core.SPONSOR_SLOTS.filter(slot => slot.y > 19 * 32).length, 5);
  const gameState = { sponsors: Array.from({ length: 45 }, (_, index) => ({ id: `c${index}`, image: `${index}.png` })) };
  const first = Array.from(core.updateSponsorRotation(gameState, 0, () => 0.42));
  assert.equal(first.length, 20);
  assert.deepEqual(Array.from(core.updateSponsorRotation(gameState, 59999, () => 0.42), item => item.id), first.map(item => item.id));
  const second = Array.from(core.updateSponsorRotation(gameState, 60000, () => 0.42));
  const third = Array.from(core.updateSponsorRotation(gameState, 120000, () => 0.42));
  assert.equal(second.length, 20);
  assert.equal(third.length, 5);
  assert.equal(new Set([...first, ...second, ...third].map(item => item.id)).size, 45);
  assert.match(source, /rotation\.nextAt=now\+60000/);
  assert.match(css, /\.pesca-sponsor-description/);
});

test("v25 amplia anúncios no mapa e mostra a imagem completa na modal", () => {
  assert.match(source, /function drawSponsorCover/);
  assert.match(source, /Math\.max\(innerW\/img\.naturalWidth,innerH\/img\.naturalHeight\)/);
  assert.match(source, /w=46,h=44/);
  assert.match(source, /strokeRect\(-25,-24,50,48\)/);
  assert.match(css, /\.pesca-sponsor-gallery img\{[^}]*height:auto/);
  assert.match(css, /\.pesca-sponsor-gallery img\{[^}]*object-fit:contain/);
  assert.match(css, /object-position:center/);
  assert.doesNotMatch(css, /\.pesca-sponsor-gallery figure\{[^}]*height:150px/);
});

test("v26 permite exemplares extraordinários acima do máximo comum", () => {
  assert.equal(core.EXTRAORDINARY_CHANCE, 0.0025);
  let extraordinary = null;
  for (let seed = 1; seed <= 20000 && !extraordinary; seed += 1) {
    const fish = core.generateFish(seed, core.SPOTS[3], 21);
    if (fish.extraordinary) extraordinary = fish;
  }
  assert.ok(extraordinary);
  const species = core.SPECIES.find(item => item.id === extraordinary.speciesId);
  assert.ok(extraordinary.length > species.maxL);
  assert.ok(extraordinary.length <= species.maximoBiologicoReferencia);
  assert.ok(extraordinary.weight <= core.biologicalMaxWeight(species));
  assert.equal(extraordinary.rarity, "LENDÁRIO");
  assert.equal(extraordinary.trophyClass, "MONSTRO");
  assert.equal(core.validateFishDimensions(extraordinary), true);
  assert.match(source, /1 em cada 400 peixes/);
  assert.match(source, /EXTRAORDINÁRIO/);
});

test("v26 registra e apresenta o Hall da Sorte do Tucunaré Dourado", () => {
  const rows = core.normalizeGoldenHall({
    ana: { name: "Ana", total: 1, bestWeight: 12, bestLength: 98, lastAt: 10 },
    bia: { name: "Bia", total: 2, bestWeight: 10, bestLength: 91, lastAt: 20 }
  });
  assert.deepEqual(Array.from(rows, item => item.name), ["Bia", "Ana"]);
  assert.match(source, /jogos\/olaPesca\/goldenHall\/\$\{localId\}/);
  assert.match(source, /ref\("jogos\/olaPesca\/goldenHall"\)\.once\("value"\)/);
  assert.match(source, /Hall da Sorte/);
  assert.match(source, /c\?\.speciesId!=="tucunare_dourado"/);
  assert.match(css, /\.pesca-golden-table/);
});

test("v18 adiciona fauna, reforça o casal de tucunarés e mostra horário no ranking", () => {
  assert.match(source, /function drawDuck/);
  assert.match(source, /function drawHeron/);
  assert.match(source, /function drawWildlife/);
  assert.match(source, /drawTucunareShadow=function/);
  assert.ok(source.includes("[-9,-3,4,11].forEach"));
  assert.match(source, /function rankingDateTime/);
  assert.match(source, /toLocaleTimeString\("pt-BR"/);
  assert.match(source, /Pescado em \$\{rankingDateTime/);
});

test("v19 explica a raridade por espécie e compartilha o jogo diretamente", () => {
  assert.match(source, /data-help-tab="rarity"/);
  assert.match(source, /mesma espécie/);
  assert.match(source, /até um lambari pode ser lendário/);
  assert.match(source, /data-share-game/);
  assert.match(source, /navigator\.share/);
  assert.match(source, /url\.hash="#ola-pesca"/);
  assert.match(css, /\.pesca-help-tabs/);
});

test("v22 recolhe a linha acima de 10% e mantém o peixe na vara por 3 segundos", () => {
  const state = {
    cast: { power: 0.8, dir: "right", distance: 80, target: { x: 500, y: 200 } },
    battle: { pulls: 2, need: 4 },
    player: { x: 100, y: 200 }
  };
  assert.equal(core.queueReelStep(state), 40);
  core.updateReelAnimation(state, 360);
  assert.ok(state.cast.target.x < 500);
  state.cast.power = 0.11;
  state.cast.target = { x: 500, y: 200 };
  state.battle.pulls = 1;
  assert.equal(core.queueReelStep(state), 60);
  state.cast.power = 0.1;
  assert.equal(core.queueReelStep(state), null);
  assert.match(source, /cast\.power<=\.1/);
  assert.match(source, /remainingDistance/);
  assert.match(source, /const reeling=g\.mode==="battle"/);
  assert.match(source, /drawFightingFishV19\(c,g,n,q\)/);
  assert.match(source, /"NA BORDA!"/);
  assert.match(source, /setTimeout\(\(\)=>game===g&&g\.mode==="battle"&&caught\(g\),430\)/);
  assert.match(source, /Olha o peixe pendurado na vara!",2800/);
  assert.match(source, /showCatch\(g,captured\)\},3000/);
});

test("v22 apresenta imagens e convite do próprio comércio sem apoio ao jogo", () => {
  assert.match(source, /class="pesca-sponsor-gallery"/);
  assert.match(source, /sponsorSources\(entry\.item\)/);
  assert.match(source, /Conheça \$\{esc\(entry\.item\.name\)\} e prestigie o comércio local!/);
  assert.doesNotMatch(source, /APOIO AO CARLOPESCA/);
  assert.match(css, /\.pesca-sponsor-gallery/);
});

test("v20 abre o cliente somente ao pressionar a ação diante do anúncio", () => {
  assert.match(source, /checkSponsorVisit=function\(g\)\{g\.nearSponsor=g\.mode==="explore"\?nearestSponsor\(g\):null\}/);
  assert.match(source, /const startChargeV20=startCharge/);
  assert.match(source, /if\(sponsor\)\{showSponsorThanks\(g,sponsor\);return\}/);
  assert.match(source, /APERTE A PARA CONHECER/);
  assert.match(source, /textContent="CONHECER"/);
  assert.match(source, /function drawSponsorActionBadge/);
  assert.match(source, /fillText\("A",18,-19\)/);
});

test("v21 carrega imagens externas e só usa texto depois de falha real", () => {
  assert.doesNotMatch(source, /crossOrigin="anonymous"/);
  assert.match(source, /img\.sponsorState="loading"/);
  assert.match(source, /img\.onload=\(\)=>\{img\.sponsorState="loaded"\}/);
  assert.match(source, /img\.onerror=\(\)=>\{img\.sponsorState="error"\}/);
  assert.match(source, /function preloadSponsorImages/);
  assert.match(source, /else if\(result\.loading\)drawSponsorLoading/);
  assert.deepEqual(
    Array.from(core.sponsorSources({ image: "logo.png", images: ["produto.png", "logo.png"] })),
    ["produto.png", "logo.png"]
  );
});

test("v3 aplica fisgada corporal, duas falhas vermelhas e frases de fuga", () => {
  assert.match(source, /HOOK_POINTS=\["Pela boca"/);
  assert.match(source, /hookPoint:HOOK_POINTS/);
  assert.match(source, /b\.redHits>=2/);
  assert.match(source, /LOSE_QUOTES/);
  assert.match(source, /2 erros no vermelho = escapou/);
});

test("v3 mantém cardume por dois minutos e força uma única espécie", () => {
  assert.match(source, /expiresAt:Date\.now\(\)\+120000/);
  assert.match(source, /schoolSpeciesId:school/);
  assert.match(source, /table:\{\[g\.cast\.schoolSpeciesId\]:1\}/);
  assert.match(source, /function drawSchool/);
});

test("v3 mostra sprites dos tucunarés e imagem do peixe no ranking", () => {
  assert.match(source, /tucunare-azulao-v3\.png/);
  assert.match(source, /tucunare-vermelho-v3\.png/);
  assert.match(source, /speciesId:better\?c\.speciesId/);
  assert.match(source, /pesca-rank-item[\s\S]*fish-sprite/);
  assert.match(css, /grid-template-columns:38px 66px 1fr auto/);
});

test("v5 desenha a lancha em vistas coerentes com motor, bancos e rastro", () => {
  assert.match(source, /function drawBoatWake/);
  assert.match(source, /boat\(c,x,y\+5,g\.player\.facing,moving,n\)/);
  assert.match(source, /facing==="up"/);
  assert.match(source, /else\{const up=facing==="up"/);
  assert.match(source, /fillRect\(-12,up\?7:-12,24,5\)/);
  assert.match(source, /fillRect\(-7,up\?23:-31,14,10\)/);
  assert.match(source, /rgba\(220,250,255,\.72\)/);
  assert.match(source, /TREE_POSITIONS/);
  assert.match(source, /function drawTree/);
  assert.match(source, /function drawSnag/);
  assert.match(source, /#326a38/);
  assert.equal(core.SNAG.radius, 72);
  assert.match(source, /id:"galhada"/);
  assert.match(source, /bonus:\.16/);
});

test("v4 afunda a boia na mordida e em cada puxada correta", () => {
  assert.match(source, /g\.bobberAnimationAt=performance\.now\(\)/);
  assert.match(source, /sink\*17/);
  assert.match(source, /elapsed<560/);
  assert.match(source, /g\.mode==="waiting"\|\|animating/);
});

test("v4 usa relação alométrica realista entre comprimento e peso", () => {
  for (const item of core.SPECIES) {
    assert.ok(item.power >= 2.9 && item.power <= 3.25, `${item.name}: expoente ${item.power}`);
  }
});

test("v5 separa a fala do personagem e mostra somente a probabilidade na captura", () => {
  assert.match(source, /const CATCH_QUOTES=\{lambari:/);
  assert.match(source, /pesca-character-quote/);
  assert.match(source, /Probabilidade de captura/);
  assert.match(source, /CHANCE_LABEL\[c\.rarity\]/);
  assert.match(css, /\.pesca-character-quote p:after/);
  assert.match(css, /\.pesca-catch-probability/);
});

test("v5 usa modal mobile completo e ranking com o maior peixe de todos", () => {
  assert.match(css, /@media\(max-width:600px\)\{\.pesca-catch\{position:fixed/);
  assert.match(css, /min-height:100dvh/);
  assert.match(source, /loadRanking=async function/);
  assert.match(source, /ref\("jogos\/olaPesca\/ranking"\)\.once\("value"\)/);
  assert.match(source, /Maior: \$\{esc\(x\.speciesName/);
  assert.match(source, /todos os participantes/);
});

test("v6 mostra a chance em porcentagem e fala no personagem após fechar", () => {
  assert.match(source, /CHANCE_PERCENT=\{COMUM:"65%",INCOMUM:"23%",RARO:"9%",ÉPICO:"2,7%",LENDÁRIO:"0,3%"\}/);
  assert.match(source, /Probabilidade aproximada de captura/);
  assert.match(source, /g\.pendingCatchQuote=CATCH_QUOTES/);
  assert.match(source, /setTimeout\(\(\)=>game===g&&characterSpeech\(g,quote\),120\)/);
  assert.match(source, /function characterSpeech/);
  assert.match(css, /\.pesca-message\.character-speech/);
});

test("v6 amplia as imagens nos recordes pessoais e no ranking", () => {
  assert.match(source, /function openFishPreview/);
  assert.match(source, /data-fish-preview/);
  assert.match(source, /button\.className="pesca-record-fish"/);
  assert.match(source, /class="pesca-rank-fish"/);
  assert.match(source, /Referência máxima da espécie no jogo/);
  assert.match(css, /\.pesca-fish-preview/);
});

test("v9 aumenta a faixa verde e mostra a espécie fisgada no salto acima de 6 kg", () => {
  assert.match(source, /function battleGreen/);
  assert.match(source, /width=14\+tired\*24/);
  assert.match(source, /b\.cursor>=z\.left&&b\.cursor<=z\.right/);
  assert.match(source, /g\.fish\.weight<=6/);
  assert.match(source, /jump=Math\.sin\(t\*Math\.PI\)/);
  assert.match(source, /s=BY\[g\.fish\.speciesId\],img=fightingFishImage\(s\)/);
  assert.match(source, /fightingFishImage\(BY\[g\.fish\.speciesId\]\)/);
  assert.match(source, /if\(!img\?\.naturalWidth\)return/);
  assert.match(source, /c\.drawImage\(img,\(s\.sprite%4\)\*sw/);
  assert.match(source, /drawFightingFish\(c,g,n,q\)/);
});

test("v6 provoca tentativas secas e anima a vara durante o arremesso", () => {
  assert.match(source, /function dryCastTease/);
  assert.match(source, /A árvore não morde a isca/);
  assert.match(source, /No meio do nada/);
  assert.match(source, /return characterSpeech\(g,dryCastTease\(g\)\)/);
  assert.match(source, /e\.code!=="KeyA"\|\|g\.mode!=="explore"/);
  assert.match(source, /g\.keys\.left=false;startCharge\(g\)/);
  assert.match(source, /lift=charge\*36\+castSwing\*28/);
  assert.match(source, /g\.castAnimationAt=performance\.now\(\)/);
});

test("v10 usa o ID local, migra a chave de autenticação e mantém todos os jogadores", () => {
  const ranking = [
    { id: "local-a", name: "Ana", speciesId: "pintado", speciesName: "Pintado", bestWeight: 12, bestLength: 90, captures: 4 },
    { id: "local-a2", name: "Ana", speciesId: "traira", speciesName: "Traíra", bestWeight: 7, bestLength: 62, captures: 2 },
    { id: "local-b", name: "Beto", speciesId: "pacu", speciesName: "Pacu", bestWeight: 5, bestLength: 50, captures: 2 },
    { id: "uid-ana", ownerUid: "uid-ana", name: "Ana", speciesId: "tilapia", speciesName: "Tilápia", bestWeight: 4, bestLength: 55, captures: 1 }
  ];
  const progress = [
    { id: "uid-ana", userId: "uid-ana", rankingPlayerId: "local-a", playerName: "Ana", captures: [{ speciesId: "pintado", speciesName: "Pintado", weight: 12, length: 90, capturedAt: "2026-09-23T10:00:00.000Z" }], stats: { totalFishCaught: 8 } },
    { id: "uid-cida", userId: "uid-cida", rankingPlayerId: "local-c", playerName: "Cida", captures: [{ speciesId: "carpa", speciesName: "Carpa", weight: 8, length: 70, capturedAt: "2026-09-23T11:00:00.000Z" }], stats: { totalFishCaught: 3 } }
  ];
  const merged = core.mergeRankingEntries(ranking, progress);
  assert.equal(merged.length, 4);
  assert.deepEqual(Array.from(merged, item => item.name), ["Ana", "Cida", "Ana", "Beto"]);
  assert.equal(merged[0].ownerUid, "uid-ana");
  assert.equal(merged[0].captures, 8);
  assert.match(source, /jogos\/olaPesca\/users/);
  assert.match(source, /function rankingPlayerKey\(\)\{return playerId\(\)\}/);
  assert.match(source, /ranking\/\$\{localId\}/);
  assert.match(source, /a\.length===1\?"jogador":"jogadores"/);
});

test("v10 classifica lendário pelo peso e comprimento relativos da espécie", () => {
  for (const species of core.SPECIES) {
    assert.equal(core.rarityBySize(species, species.maxL, species.maxW), "LENDÁRIO");
    assert.notEqual(core.rarityBySize(species, species.maxL, species.minW), "LENDÁRIO");
    assert.notEqual(core.rarityBySize(species, species.minL, species.maxW), "LENDÁRIO");
  }
  assert.match(source, /lengthRatio>=\.94&&z\.weightRatio>=\.92/);
  assert.match(source, /rarity:extraordinary\?"LENDÁRIO":rarityBySize\(s,length,weight\)/);
});

test("v10 reproduz som de impacto quando a boia cai na água", () => {
  assert.match(source, /function splashSound\(delay=\.3\)/);
  assert.match(source, /createBuffer\(1,frames,a\.sampleRate\)/);
  assert.match(source, /if\(a\.state==="suspended"\)a\.resume\(\)/);
  assert.match(source, /filter\.type="lowpass"/);
  assert.match(source, /if\(g\.mode==="waiting"\)splashSound\(1\.1\)/);
});

test("v12 carrega Duda, permite o retorno do JP e mostra a data da pescaria", () => {
  const ranking = [
    { id: "mue998rs-viuinu4", name: "Bruno Fabro", bestWeight: 20.5, bestLength: 90.5, speciesId: "carpa", speciesName: "Carpa", bestAt: 1790180344040 },
    { id: "muemyg23-n8ctz7u", name: "Duda", bestWeight: 12.15, bestLength: 95.6, speciesId: "pintado", speciesName: "Pintado", bestAt: 1790200469664 },
    { id: "mue7bb2q-iroenw4", name: "JP", bestWeight: 5.291, bestLength: 88, speciesId: "pintado", speciesName: "Pintado", bestAt: 1790202000000 },
    { id: "uid-bruno", ownerUid: "uid-bruno", name: "Bruno Fabro", bestWeight: 4.3, bestLength: 60, speciesId: "tilapia", speciesName: "Tilápia", bestAt: 1790201178170 }
  ];
  const merged = core.mergeRankingEntries(ranking);
  assert.deepEqual(Array.from(merged, item => item.name), ["Bruno Fabro", "Duda", "JP"]);
  assert.equal(merged.find(item => item.name === "Duda")?.bestWeight, 12.15);
  assert.equal(merged.some(item => item.name === "JP"), true);
  assert.doesNotMatch(source, /RANKING_BLOCKED_IDS/);
  assert.match(source, /function fetchRankingRows/);
  assert.match(source, /ranking\.json\?ts=\$\{Date\.now\(\)\}/);
  assert.match(source, /cache:"no-store"/);
  assert.match(source, /rankingTimeout\(task,ms=3500\)/);
  assert.match(source, /Pescado em \$\{rankingDate\(x\.bestAt\|\|x\.updatedAt\)\}/);
});

test("geração determinística mantém peso e comprimento correlacionados", () => {
  for (const spot of core.SPOTS) {
    for (let seed = 1; seed <= 800; seed += 1) {
      const fish = core.generateFish(seed, spot, 21);
      assert.equal(core.validateFishDimensions(fish), true);
      assert.ok(fish.length > 0 && fish.weight > 0);
    }
  }
  const first = core.generateFish(987654, core.SPOTS[2], 20);
  const repeated = core.generateFish(987654, core.SPOTS[2], 20);
  assert.deepEqual({ species: first.speciesId, length: first.length, weight: first.weight, rarity: first.rarity }, { species: repeated.speciesId, length: repeated.length, weight: repeated.weight, rarity: repeated.rarity });
});

test("capturas registram recorde, PESCAdex e histórico", () => {
  const progress = core.emptyProgress();
  const capture = core.generateFish(42, core.SPOTS[1], 12);
  const originalLocalStorage = globalThis.localStorage;
  globalThis.localStorage = { setItem() {} };
  context.localStorage = globalThis.localStorage;
  core.captureFish(progress, capture);
  assert.equal(capture.isPersonalRecord, true);
  assert.equal(progress.discovered[capture.speciesId], true);
  assert.equal(progress.stats.totalFishCaught, 1);
  assert.equal(progress.records[capture.speciesId].captureId, capture.id);
  globalThis.localStorage = originalLocalStorage;
});

test("v27 soma o maior comprimento de cada espécie no ranking", () => {
  const ranking = [{
    id: "ana",
    name: "Ana",
    speciesRecords: {
      piau: { speciesName: "Piau", length: 38, weight: 1.1, capturedAt: 10 },
      pacu: { speciesName: "Pacu", length: 72.5, weight: 9.2, capturedAt: 20 }
    }
  }, {
    id: "bia",
    name: "Bia",
    speciesId: "pintado", speciesName: "Pintado", bestLength: 100, bestWeight: 18, bestAt: 30
  }];
  const progress = [{ rankingPlayerId: "ana", playerName: "Ana", records: { piau: { length: 41, weight: 1.2, recordDate: "2026-09-24T10:00:00.000Z" } } }];
  const rows = core.mergeScoreRankingEntries(ranking, progress);
  assert.deepEqual(Array.from(rows, row => row.name), ["Ana", "Bia"]);
  assert.equal(rows[0].score, 113.5);
  assert.equal(rows[0].speciesCount, 2);
  assert.equal(rows[0].speciesRecords.piau.length, 41);
  assert.deepEqual({ ...core.rankingScore(rows[0].speciesRecords) }, { score: 113.5, speciesCount: 2, totalWeight: 10.4 });
});

test("v27 abre a coleção do jogador e explica a pontuação", () => {
  assert.match(source, /function openRankingProfile/);
  assert.match(source, /data-ranking-player/);
  assert.match(source, /1 cm = 1 ponto/);
  assert.match(source, /Como funciona o ranking/);
  assert.match(source, /jogos\/olaPesca\/users\.json/);
  assert.match(css, /\.pesca-ranking-profile-list/);
  assert.match(css, /grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
});

test("v28 normaliza campeonato, período e etapa ativa", () => {
  const config = core.normalizeFishingCompetitionConfig({
    freeRoundId: "rodada-2",
    championshipEnabled: true,
    showModeChoice: true,
    championship: {
      id: "copa",
      title: "Copa da Represa",
      startAt: 100,
      endAt: 500,
      stages: [
        { id: "final", name: "Final", startAt: 300, endAt: 500, prize: "Troféu" },
        { id: "classificatoria", name: "Classificatória", startAt: 100, endAt: 299, prize: "Kit pesca" }
      ]
    }
  });
  assert.equal(config.freeRoundId, "rodada-2");
  assert.deepEqual(Array.from(config.championship.stages, stage => stage.id), ["classificatoria", "final"]);
  assert.equal(core.championshipAvailable(config, 250), true);
  assert.equal(core.championshipAvailable(config, 600), false);
  assert.equal(core.activeFishingStage(config, 350).id, "final");
});

test("v28 separa rodada livre, campeonato e ranking das etapas", () => {
  assert.match(source, /data-mode-choice/);
  assert.match(source, /config\.showModeChoice&&config\.championshipEnabled/);
  assert.match(source, /Pesca Livre/);
  assert.match(source, /Campeonato/);
  assert.match(source, /championships\/"\+championship\.id/);
  assert.match(source, /"\/stages\/"\+stage\.id\+"\/ranking"/);
  assert.match(source, /roundId==="legacy"/);
  assert.match(source, /Cada modalidade possui seu próprio ranking/);
  assert.match(css, /\.pesca-mode-choice/);
  assert.match(css, /\.pesca-mode-badge/);
  assert.match(source, /ETAPA ATUAL/);
  assert.match(css, /\.pesca-stage-banner/);
});

test("v28 oferece ao Master campeonato, etapas, prêmios e nova rodada confirmada", () => {
  assert.match(panelHtml, /data-view="pescaConfig"/);
  assert.match(panelHtml, /id="fishingChampionshipForm"/);
  assert.match(panelHtml, /id="fishingStagesList"/);
  assert.match(panel, /Prêmio da etapa/);
  assert.match(panelHtml, /id="fishingResetRanking"/);
  assert.match(panel, /function saveFishingChampionship/);
  assert.match(panel, /function resetFishingFreeRanking/);
  assert.match(panel, /digite ZERAR/);
  assert.match(panel, /rankingArchives\//);
  assert.match(panel, /championships\//);
  assert.match(panelCss, /\.fishing-stage-row/);
  assert.match(panel, /numero: 903/);
  assert.match(panel, /label: "v910"/);
});

test("v29 preserva o mistério do Dourado e explica a pontuação do ranking", () => {
  assert.doesNotMatch(source, /Quem já encontrou o lendário Tucunaré Dourado na Pedra Dourada/);
  assert.doesNotMatch(source, /O primeiro sortudo ainda está pescando perto da pedra/);
  assert.match(source, /O lendário Tucunaré Dourado existe no jogo/);
  assert.match(source, /o próximo nome neste Hall da Sorte pode ser o seu/);
  assert.match(source, /A pontuação é a soma dos tamanhos dos peixes/);
  assert.match(css, /\.pesca-ranking-explanation/);
});

test("v30 destaca somente um jogador quando registros compartilham a mesma conta", () => {
  const rows = [
    { id: "jp-local", name: "JP", ownerUid: "conta-compartilhada" },
    { id: "bruno-local", name: "Bruno Fabro", ownerUid: "conta-compartilhada" }
  ];
  assert.equal(core.currentRankingPlayerId(rows, "bruno-local", "conta-compartilhada"), "bruno-local");
  assert.equal(core.currentRankingPlayerId(rows, "outro-navegador", "conta-compartilhada"), "jp-local");
  const selected = rows.filter(row => row.id === core.currentRankingPlayerId(rows, "bruno-local", "conta-compartilhada"));
  assert.equal(selected.length, 1);
  assert.equal(selected[0].name, "Bruno Fabro");
});

test("v31 preserva o nome digitado e reconhece códigos automáticos", () => {
  assert.equal(core.isGeneratedFishingName("Pescador GP7W"), true);
  assert.equal(core.isGeneratedFishingName("Maria Silva"), false);
  assert.equal(core.preferredFishingName("Maria Silva", "Pescador GP7W", "local-gp7w"), "Maria Silva");
  assert.equal(core.preferredFishingName("Pescador GP7W", "Maria Silva", "local-gp7w"), "Maria Silva");
  const rows = core.mergeScoreRankingEntries([{
    id: "local-gp7w", name: "Maria Silva", speciesRecords: { piau: { speciesName: "Piau", length: 38, weight: 1.1 } }
  }], [{
    rankingPlayerId: "local-gp7w", playerName: "Pescador GP7W", records: { piau: { length: 38, weight: 1.1 } }
  }]);
  assert.equal(rows[0].name, "Maria Silva");
  assert.match(source, /if\(ask&&\(!n\|\|isGeneratedFishingName\(n\)\)\)/);
});

test("v32 vira rosto e boné e oferece pistas falsas nos pescadores da margem", () => {
  assert.match(source, /const side=facing==="left"\?-1:1,vertical=facing==="up"\|\|facing==="down"/);
  assert.match(source, /if\(!vertical\)c\.scale\(side,1\)/);
  assert.match(source, /if\(back\)\{c\.fillStyle=hair/);
  assert.equal(core.GOLDEN_FISHER_HINTS.length, core.SHORE_FISHERS.length);
  assert.match(core.GOLDEN_FISHER_HINTS.join(" "), /Todo pescador é mentiroso/);
  for (const hint of core.GOLDEN_FISHER_HINTS) assert.doesNotMatch(hint, /pedra|canto inferior|direito/i);
  assert.match(source, /function nearestShoreFisher/);
  assert.match(source, /APERTE A PARA OUVIR/);
  assert.match(source, /shoreFisherSpeech\(g,fisher\)/);
  assert.match(css, /\.pesca-message\.shore-fisher-speech/);
});

test("v33 eleva margens, adiciona goiabas e anima peixe grande distante", () => {
  assert.match(source, /function drawRaisedBanks/);
  assert.ok(new Set(Array.from({ length: 12 }, (_, index) => core.bankHeight(index, index % 5))).size > 1);
  assert.match(source, /for\(const\[fx,fy,r\]of\[\[-11,-2,3\]/);
  assert.equal(core.DISTANT_JUMP_POINTS.length, 6);
  const player = { player: { x: core.DISTANT_JUMP_POINTS[0].x, y: core.DISTANT_JUMP_POINTS[0].y } };
  const point = core.chooseDistantJumpPoint(player, () => 0);
  assert.ok(Math.hypot(point.x - player.player.x, point.y - player.player.y) >= 32 * 6);
  assert.match(source, /function drawDistantFishJump/);
  assert.match(source, /g\.player\.facing=Math\.abs\(dx\)>Math\.abs\(dy\)/);
  assert.match(source, /startled\?Math\.abs\(Math\.sin/);
});

test("v34 preserva o píer original e faz a garça cruzar o cenário", () => {
  assert.match(source, /MAP\[y\]\[x\]==="W"\|\|MAP\[y\]\[x\]==="P"/);
  assert.equal(core.HERON_ROUTES.length, 2);
  const route = core.HERON_ROUTES[0];
  const resting = core.heronFlightState(0, route);
  const flying = core.heronFlightState(29000, route);
  const landed = core.heronFlightState(33000, route);
  assert.equal(resting.flying, false);
  assert.equal(flying.flying, true);
  assert.equal(landed.flying, false);
  assert.ok(flying.x > route.from.x && flying.x < route.to.x);
  assert.equal(landed.x, route.to.x);
  assert.match(source, /function drawFlyingHeron/);
});

test("v35 oferece pistas verdadeiras, pato-guia e salto brilhante do Dourado", () => {
  const hints = core.GOLDEN_FISHER_HINTS.join(" ");
  assert.match(hints, /140 metros para leste/);
  assert.match(hints, /60 metros para o sul/);
  assert.match(hints, /margem sudeste/);
  assert.equal(core.DUCKS.filter(duck => duck.catchable).length, 1);
  const guide = core.DUCKS.find(duck => duck.catchable);
  const position = core.duckPosition(guide, 1000);
  assert.equal(core.guideDuckHit(position, 1000).duck, guide);
  assert.equal(core.guideDuckHit({ x: 0, y: 0 }, 1000), null);
  assert.match(source, /hitGuideDuck/);
  assert.match(source, /g\.fish\?\.isGuideDuck.*drawGuideDuckBody/);
  assert.match(source, /Você não pescou um pato/);
  assert.ok(source.includes("to:{...GUIDE_DUCK_PERCH}"));
  assert.match(source, /shadowColor="#ffd84d"/);
  assert.match(source, /BY[.]tucunare_dourado/);
  assert.match(css, /\.pesca-duck-catch/);
});

test("v36 usa a arte detalhada do Tucunaré Dourado no salto", () => {
  assert.ok(source.includes("s=BY.tucunare_dourado,img=fightingFishImage(s)"));
  assert.ok(source.includes("c.drawImage(img,-40,-20,80,40)"));
  assert.match(source, /createRadialGradient/);
  assert.match(source, /globalCompositeOperation="screen"/);
  assert.match(source, /const sweep=c.createLinearGradient/);
  assert.match(source, /droplet=Math.sin/);
});
test("v37 move o pato-guia livremente, amplia margens e adiciona luz noturna", () => {
  const guide = core.DUCKS.find(duck => duck.catchable);
  assert.equal(guide, core.DUCKS.reduce((top, duck) => duck.y < top.y ? duck : top));
  const before = core.duckPosition(guide, 99999);
  const after = core.duckPosition(guide, 100001);
  assert.ok(Math.hypot(after.x - before.x, after.y - before.y) < 2);
  assert.equal(source.includes("step=(n*.012"), false);
  assert.ok(source.includes("if(whiteEye){c.fillStyle="));
  assert.ok(source.includes("position.direction,duck.catchable,true,false"));
  assert.match(source, /returning:true/);
  assert.equal(core.MAP[5][28], "W");
  assert.equal(core.MAP[5][29], ".");
  assert.equal(core.MAP[5][30], ".");
  assert.ok(source.includes("distance<=T*1.1"));
  assert.equal(core.isNightHour(23), true);
  assert.equal(core.isNightHour(3), true);
  assert.equal(core.isNightHour(12), false);
  const lit = core.pierLightFishingTable({ jundia: 10, pintado: 8, traira: 6, corvina: 4, tilapia: 20 });
  assert.ok(lit.jundia > 10 && lit.pintado > 8 && lit.traira > 6 && lit.corvina > 4);
  const attracted = core.pierLightFishingTable({ tilapia: 20 });
  assert.ok(attracted.jundia > 0 && attracted.pintado > 0 && attracted.traira > 0 && attracted.corvina > 0);
  assert.equal(lit.tilapia, 20);
  assert.equal(core.nearPierLightSwitch({ mode: "explore", player: { x: core.PIER_LIGHT.switchX, y: core.PIER_LIGHT.switchY, inBoat: false } }), true);
  assert.match(source, /A PARA.*ACENDER/);
  assert.ok(source.includes("nearDock(g)||nearPierLightSwitch(g)"));
  assert.ok(source.includes("pierLightFishingTable(g.spot.table)"));
  assert.match(source, /Peixes noturnos estão se aproximando/);
});
test("v38 refina patos, casal, Dourado e recolhimento do guia", () => {
  assert.ok(core.PIER_LIGHT.switchX <= 7 * 32);
  assert.ok(core.PIER_LIGHT.switchY > 11 * 32);
  assert.ok(source.includes('strokeStyle="rgba(255,244,166,.72)"'));
  assert.ok(source.includes("[-13,-3,7].forEach"));
  assert.ok(source.includes("scale=index?.69:.76"));
  assert.match(source, /bezierCurveTo/);
  assert.equal(core.GUIDE_DUCK_PERCH.x, core.GOLDEN_ROCK.x);
  assert.ok(core.GUIDE_DUCK_PERCH.y < core.GOLDEN_ROCK.y);
  assert.ok(source.includes("drawGuideDuckBody(c,GUIDE_DUCK_PERCH.x,GUIDE_DUCK_PERCH.y"));
  assert.match(source, /function drawDetailedDuck/);
  assert.match(source, /body.addColorStop/);
  assert.ok(source.includes("drawGuideDuckBody(c,130,70,0,3.2"));
  const duckReel = {
    cast: { power: 0.08, target: { x: 320, y: 320 }, distance: 8, dir: "right" },
    battle: { pulls: 1, need: 4 },
    fish: { isGuideDuck: true },
    player: { x: 64, y: 64 }
  };
  assert.notEqual(core.queueReelStep(duckReel), null);
  assert.ok(duckReel.cast.reelAnimation.to.x < 320);
});
test("v39 posiciona o interruptor na margem, libera às 18h e comemora peixões", () => {
  const row = Math.floor(core.PIER_LIGHT.switchY / 32);
  const col = Math.floor(core.PIER_LIGHT.switchX / 32);
  assert.equal(core.PIER_LIGHT.switchX, 7 * 32);
  assert.equal(core.MAP[row][col], ".");
  assert.equal(core.MAP[row][col + 1], "W");
  assert.ok(Math.hypot(core.PIER_LIGHT.switchX - 7.5 * 32, core.PIER_LIGHT.switchY - 10.5 * 32) > 32);
  assert.equal(core.isNightHour(17), false);
  assert.equal(core.isNightHour(18), true);
  assert.equal(core.isNightHour(5), true);
  assert.equal(core.isNightHour(6), false);
  assert.ok(source.includes("FUNCIONA DAS 18H ÀS 6H"));
  assert.match(source, /function happyCatchSound/);
  assert.ok(source.includes('SpeechSynthesisUtterance("Uhul!")'));
  assert.ok(source.includes("if(captured.weight>10)happyCatchSound()"));
});
test("v40 adiciona pescadoras e compartilhamento de tucunaré lendário", () => {
  const women = core.SHORE_FISHERS.filter(fisher => fisher.gender === "woman");
  assert.equal(women.length, 2);
  assert.deepEqual(Array.from(women, fisher => fisher.color), ["#f2c94c", "#d96fa8"]);
  const girl = core.SHORE_FISHERS.find(fisher => fisher.gender === "girl");
  assert.equal(girl.color, "#ef6fa8");
  assert.match(source, /woman:!!p\.gender/);
  assert.match(source, /data-share-legendary/);
  assert.match(source, /Compartilhar no Instagram/);
  assert.match(source, /navigator\.share/);
  assert.match(source, /new File\(\[blob\]/);
  assert.match(source, /peixe mais raro e difícil de encontrar do jogo/);
  assert.match(source, /FEITO INCRÍVEL!/);
});

test("v40 libera o Braço Selvagem depois de um lendário", () => {
  assert.equal(core.TRIBUTARY_MAP.length, 20);
  assert.equal(core.TRIBUTARY_MAP[0].length, 32);
  assert.ok(core.TRIBUTARY_MAP.some(row => row.includes("C")));
  assert.ok(core.TRIBUTARY_MAP.some(row => row.includes("I")));
  assert.ok(core.TRIBUTARY_MAP.some(row => row.includes("P")));
  assert.equal(core.hasLegendaryAccess({ stats: { legendaryCaught: 1 }, captures: [] }), true);
  assert.equal(core.hasLegendaryAccess({ stats: {}, captures: [{ rarity: "LENDÁRIO" }] }), true);
  assert.equal(core.hasLegendaryAccess({ stats: {}, captures: [{ rarity: "ÉPICO" }] }), false);
  assert.ok(core.TRIBUTARY_SPOTS.current.table.dourado_rio > core.TRIBUTARY_SPOTS.river.table.dourado_rio);
  for (const spot of Object.values(core.TRIBUTARY_SPOTS)) {
    for (let seed = 1; seed <= 300; seed += 1) {
      const fish = core.generateFish(seed, spot, 14);
      assert.equal(core.validateFishDimensions(fish), true);
      assert.ok(Object.hasOwn(spot.table, fish.speciesId));
    }
  }
  const progress = core.emptyProgress();
  const legendary = core.generateFish(1234, core.TRIBUTARY_SPOTS.current, 14);
  legendary.rarity = "LENDÁRIO";
  const originalLocalStorage = context.localStorage;
  context.localStorage = { setItem() {} };
  core.captureFish(progress, legendary);
  assert.equal(progress.stats.legendaryCaught, 1);
  context.localStorage = originalLocalStorage;
  assert.equal(core.nearIslandDock({ zone: "tributario", mode: "explore", player: { x: core.ISLAND_DOCK.boatX, y: core.ISLAND_DOCK.boatY, inBoat: true } }), true);
  assert.equal(core.TRIBUTARY_MAP[Math.floor(core.ISLAND_DOCK.boatY / 32)][Math.floor(core.ISLAND_DOCK.boatX / 32)], "W");
  assert.equal(core.TRIBUTARY_GUESTS.length, 2);
  assert.ok(core.TRIBUTARY_GUESTS.every(guest => /!/.test(guest.joke)));
  assert.match(source, /function checkFishingMapTransition/);
  assert.match(source, /g\.player\.inBoat/);
  assert.match(source, /Ilha do Churrasco/);
  assert.match(source, /EXPLORE OUTRO CAMINHO/);
  assert.match(source, /Você desembarcou na Ilha do Churrasco/);
});
test("v41 mantém a lancha na ilha e impede sobreposição de barcos", () => {
  const obstacle = core.zoneBoatObstacles({ zone: "tributario" }, 0)[0];
  const gameState = { zone: "tributario", player: { inBoat: true } };
  assert.equal(core.boatObstacleCollision(gameState, obstacle.x, obstacle.y, 0), true);
  assert.equal(core.boatObstacleCollision(gameState, 2 * 32, 18 * 32, 0), false);
  assert.match(source, /g\.parkedBoat=\{x:g\.player\.x/);
  assert.match(source, /drawParkedPlayerBoat/);
  assert.match(source, /g\.parkedBoat=null/);
  assert.match(source, /blockedV41\(g,x,y\)\|\|boatObstacleCollision/);
});

test("v41 mantém a correnteza natural e leva ao mapa ampliado da ponte", () => {
  assert.equal(core.TRIBUTARY_MAP[3].at(-1), "C");
  assert.doesNotMatch(source, /fillText\("CORRENTEZA"/);
  assert.match(source, /tileType==="C"\?15:70/);
  assert.match(source, /function applyCurrentDrift/);
  assert.match(source, /dt\*\.012/);
  assert.equal(core.BRIDGE_MAP.length, 24);
  assert.equal(core.BRIDGE_MAP[0].length, 44);
  assert.equal(core.activeFishingMap({ zone: "ponte" }), core.BRIDGE_MAP);
  assert.match(source, /function enterBridgeMap/);
  assert.match(source, /passe por baixo dela/i);
});

test("v41 desenha tráfego e pescadores acima da lancha no Rio da Ponte", () => {
  assert.equal(core.BRIDGE_BOATS.length, 5);
  const moving = core.BRIDGE_BOATS.find(item => item.range > 0);
  const before = core.bridgeBoatPosition(moving, 0);
  const after = core.bridgeBoatPosition(moving, 10000);
  assert.notEqual(before.x, after.x);
  assert.match(source, /drawMainCharacterSpriteV64\(c,g,n,cam\)/);
  assert.match(source, /drawBridgeFisher/);
  assert.match(source, /function drawBridgeCar/);
  assert.match(source, /function drawBridgeMotorcycle/);
  assert.match(source, /Muitas espécies dividem este grande rio/);
  assert.deepEqual(Object.keys(core.BRIDGE_SPOT.table).sort(), Array.from(core.SPECIES, fish => fish.id).filter(id => id !== "pacu_cd").sort());
  for (let seed = 1; seed <= 400; seed += 1) {
    const fish = core.generateFish(seed, core.BRIDGE_SPOT, 15);
    assert.equal(core.validateFishDimensions(fish), true);
  }
});
test("v42 aprimora o dourado, a ilha e o cenário aquático da ponte", () => {
  const riverGold = Array.from(core.SPECIES).find(fish => fish.id === "dourado_rio");
  assert.equal(riverGold.scientific, "Salminus brasiliensis");
  assert.equal(riverGold.image, "images/jogos/ola-pesca/dourado-rio-v50.png");
  assert.equal(core.TRIBUTARY_MAP[4][18], "C");
  assert.equal(core.TRIBUTARY_MAP[3].at(-1), "C");
  const islandBoats = core.zoneBoatObstacles({ zone: "tributario" }, 0);
  assert.deepEqual(Array.from(islandBoats, boat => boat.facing), ["left", "up"]);
  assert.doesNotMatch(source, /CANAL LIBERADO/);
  for (let y = 1; y < core.BRIDGE_ROWS - 1; y += 1) {
    for (let x = 1; x < core.BRIDGE_COLS - 1; x += 1) {
      assert.match(core.BRIDGE_MAP[y][x], /^[WC]$/);
    }
  }
  assert.match(source, /function drawBridgeCar/);
  assert.match(source, /function drawBridgeMotorcycle/);
  assert.ok(source.includes('const cars=[{offset:80,lane:28'));
  assert.ok(source.includes('{offset:510,lane:94'));
  assert.equal(source.includes('for(const offset of[40,310,590])'), false);
  assert.equal(source.includes('for(const offset of[170,480])'), false);
});
test("v43 reposiciona o pescador para fora do acesso da correnteza", () => {
  const fisher = core.SHORE_FISHERS[4];
  assert.equal(fisher.x, 29.7 * 32);
  assert.equal(fisher.y, 8.15 * 32);
  assert.equal(fisher.waterX, 28.2 * 32);
  assert.ok(fisher.y > 7 * 32);
  assert.equal(core.MAP[Math.floor(fisher.y / 32)][Math.floor(fisher.x / 32)], ".");
  assert.equal(core.MAP[Math.floor(fisher.waterY / 32)][Math.floor(fisher.waterX / 32)], "W");
});
test("v44 restringe a galhada ao mapa principal e prepara o compartilhamento lendário", () => {
  assert.equal(core.isMainReservoir({ zone: "represa" }), true);
  assert.equal(core.isMainReservoir({}), true);
  assert.equal(core.isMainReservoir({ zone: "tributario" }), false);
  assert.equal(core.isMainReservoir({ zone: "ponte" }), false);
  assert.ok(source.includes('g.player.inBoat&&isMainReservoir(g)&&(Math.hypot(x-SNAG.x'));
  assert.ok(source.includes('nearSnag=isMainReservoir(g)&&Math.hypot(target.x-SNAG.x'));
  assert.match(source, /data-share-legendary disabled/);
  assert.match(source, /Preparando compartilhamento/);
  assert.match(source, /prepareLegendaryShare\(capture\)\.then/);
  assert.match(source, /navigator\.share\(shareData\)\.catch/);
  assert.match(source, /fallbackLegendaryShare/);
  assert.doesNotMatch(source, /async function shareLegendaryCatch/);
});
test("v45 identifica o mapa, preserva a lancha e cria o matinho dos grandões", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.match(source, /pesca-help-version/);
  assert.match(source, /mapa versão/);
  assert.match(css, /\.pesca-help-version small\{[^}]*font-size:8px/);
  assert.ok(source.includes('docked=isMainReservoir(game)&&Math.hypot(x-BOATS[1].x'));
  assert.equal(core.TRIBUTARY_ISLAND_TREES.length, 3);
  assert.match(source, /TRIBUTARY_ISLAND_TREES\.forEach/);
  assert.equal(core.TRIBUTARY_BIG_GRASS.spot.minimumWeight, 6);
  assert.ok(core.TRIBUTARY_BIG_GRASS.x < 5 * 32);
  assert.ok(core.TRIBUTARY_BIG_GRASS.y < 5 * 32);
  assert.equal(core.isTributaryBigGrass({ x: core.TRIBUTARY_BIG_GRASS.x, y: core.TRIBUTARY_BIG_GRASS.y }), true);
  assert.equal(core.isTributaryBigGrass({ x: 15 * 32, y: 10 * 32 }), false);
  for (let seed = 1; seed <= 500; seed += 1) {
    const fish = core.generateFish(seed, core.TRIBUTARY_BIG_GRASS.spot, 15);
    assert.ok(fish.weight > 6);
    assert.equal(core.validateFishDimensions(fish), true);
  }
});
test("v46 mantém os anúncios da lateral direita inteiros dentro do mapa", () => {
  const canvasWidth = 32 * 32;
  const rightSlots = core.SPONSOR_SLOTS.filter(slot => slot.x >= 31 * 32);
  assert.equal(rightSlots.length, 5);
  assert.ok(rightSlots.every(slot => slot.x === 31 * 32));
  assert.ok(rightSlots.every(slot => slot.x + 23 <= canvasWidth));
  assert.ok(rightSlots.every(slot => slot.x + 25 <= canvasWidth));
  assert.match(source, /strokeRect\(-25,-24,50,48\)/);
});

test("v47 preserva o segredo do matinho, amplia o desembarque e contextualiza as piadas", () => {
  assert.match(source, /Esse matinho pode ser o da sorte!/);
  assert.doesNotMatch(source, /Aqui só aparecem peixes acima de 6 kg/);
  const boatAt = (x, y) => ({ zone: "tributario", mode: "explore", player: { x, y, inBoat: true } });
  const touchingEverySide = [
    boatAt(8.15 * 32, 10.5 * 32),
    boatAt(14.85 * 32, 10.5 * 32),
    boatAt(11.5 * 32, 9.15 * 32),
    boatAt(11.5 * 32, 11.85 * 32)
  ];
  assert.ok(touchingEverySide.every(core.nearIslandDock));
  assert.equal(core.nearIslandDock(boatAt(6 * 32, 6 * 32)), false);
  assert.equal(core.TRIBUTARY_GUESTS.length, 2);
  assert.ok(core.TRIBUTARY_GUESTS.every(guest => guest.joke.length > 40));
});
test("v48 inicia a correnteza na borda direita sem cruzar a rota dos tucunarés", () => {
  assert.equal(core.MAIN_PASSAGE_START_COL, 26);
  assert.equal(core.MAIN_CURRENT_START_COL, 31);
  const easternmostCouplePoint = Math.max(...core.TUCUNARE_COUPLE_ROUTE.map(point => point.x / 32));
  assert.ok(easternmostCouplePoint < core.MAIN_CURRENT_START_COL);
  assert.match(source, /const current=x>=MAIN_CURRENT_START_COL/);
  assert.match(source, /current\?"#267c9e":"#287fa8"/);
  assert.match(source, /col>=mainPassageStartCol\(row\)&&col<COLS/);
});
test("v49 mantém somente pedras alinhadas na borda direita", () => {
  assert.equal(core.MAIN_LOCK_ROCKS.length, 5);
  assert.ok(core.MAIN_LOCK_ROCKS.every(([x]) => x === 31.5));
  assert.ok(core.MAIN_LOCK_ROCKS.every(([x, , radius]) => x * 32 - radius >= 31 * 32 && x * 32 + radius <= 32 * 32));
  const easternmostCouplePoint = Math.max(...core.TUCUNARE_COUPLE_ROUTE.map(point => point.x / 32));
  assert.ok(core.MAIN_LOCK_ROCKS.every(([x, , radius]) => x - radius / 32 > easternmostCouplePoint));
  const topEdge = Math.min(...core.MAIN_LOCK_ROCKS.map(([, y, radius]) => y * 32 - radius));
  const bottomEdge = Math.max(...core.MAIN_LOCK_ROCKS.map(([, y, radius]) => y * 32 + radius));
  assert.ok(topEdge <= 2 * 32 && bottomEdge >= 5 * 32);
  assert.doesNotMatch(source, /EXIGE 1 LENDÁRIO/);
  assert.doesNotMatch(source, /PEGUE 1 PEIXE LENDÁRIO/);
  assert.match(source, /A passagem está fechada por pedras/);
});
test("v50 começa o acesso após a água original e preserva fauna, anúncio e modal", () => {
  assert.deepEqual({ ...core.MAIN_PASSAGE_START_BY_ROW }, { 2: 26, 3: 28, 4: 29 });
  for (const [rowText, start] of Object.entries(core.MAIN_PASSAGE_START_BY_ROW)) {
    const row = Number(rowText);
    assert.equal(core.MAP[row][start - 1], "W");
    assert.notEqual(core.MAP[row][start], "W");
    assert.ok(start < core.MAIN_CURRENT_START_COL);
  }
  const routePointsNearAccess = core.TUCUNARE_COUPLE_ROUTE.filter(point => {
    const row = Math.floor(point.y / 32);
    return row >= 2 && row <= 4;
  });
  assert.ok(routePointsNearAccess.every(point => point.x / 32 < core.mainPassageStartCol(Math.floor(point.y / 32))));
  const heronLanding = core.HERON_ROUTES[0].to;
  assert.ok(heronLanding.x / 32 < core.mainPassageStartCol(Math.floor(heronLanding.y / 32)));
  assert.match(source, /drawSnag\(c,n\);if\(isMainReservoir\(g\)\)drawMainPassage\(c,g,n\);drawSchool/);
  assert.match(source, /if\(g\.zone==="tributario"\)return drawTributaryMap\(c,n,cam,g\);return drawMapV40/);
  const rightSlots = core.SPONSOR_SLOTS.filter(slot => slot.x >= 31 * 32);
  assert.equal(rightSlots.length, 5);
  assert.ok(rightSlots.every(slot => slot.y - 25 >= 5 * 32));
  const riverGold = core.SPECIES.find(fish => fish.id === "dourado_rio");
  assert.equal(riverGold.image, "images/jogos/ola-pesca/dourado-rio-v50.png");
  const riverGoldPng = fs.readFileSync(new URL("../images/jogos/ola-pesca/dourado-rio-v50.png", import.meta.url));
  assert.ok(riverGoldPng.length > 500000);
  assert.equal(riverGoldPng.readUInt32BE(16) >= 1000, true);
  assert.equal(riverGoldPng.readUInt32BE(20) >= 500, true);
  assert.equal(riverGoldPng[25], 6);
});
test("v51 abre o canal limpo e anima as pedras no primeiro lendário", () => {
  assert.equal(core.CHANNEL_UNLOCK_DURATION, 2600);
  assert.equal(core.shouldUnlockChannel({ stats: { legendaryCaught: 0 }, captures: [] }, { rarity: "LENDÁRIO" }), true);
  assert.equal(core.shouldUnlockChannel({ stats: { legendaryCaught: 1 }, captures: [] }, { rarity: "LENDÁRIO" }), false);
  assert.equal(core.shouldUnlockChannel({ stats: { legendaryCaught: 0 }, captures: [] }, { rarity: "ÉPICO" }), false);
  assert.equal(core.shouldUnlockChannel({ stats: { legendaryCaught: 0 }, captures: [] }, { rarity: "LENDÁRIO", isGuideDuck: true }), false);
  const animation = { channelUnlock: { startedAt: 100, duration: 2600 } };
  assert.equal(core.channelUnlockProgress(animation, 100), 0);
  assert.equal(core.channelUnlockProgress(animation, 1400), 0.5);
  assert.equal(core.channelUnlockProgress(animation, 2700), 1);
  assert.equal(core.channelUnlockProgress({}, 100), null);
  const baseDrawStart = source.indexOf("drawMap=function(c,n,cam,g)");
  const bankIndex = source.indexOf("drawRaisedBanks(c,n)", baseDrawStart);
  const treesIndex = source.indexOf("TREE_POSITIONS.forEach", baseDrawStart);
  const channelIndex = source.indexOf("if(isMainReservoir(g))drawMainPassage(c,g,n)", baseDrawStart);
  assert.ok(baseDrawStart >= 0 && bankIndex < channelIndex && treesIndex < channelIndex);
  assert.match(source, /const travel=roll\*\(2\.1\+index\*\.12\)\*T/);
  assert.match(source, /c\.rotate\(roll\*Math\.PI/);
  assert.match(source, /channel-unlock-shake/);
  assert.match(source, /A passagem se abriu! As pedras rolaram para a correnteza!/);
  assert.match(source, /if\(isMainReservoir\(g\)&&g\.channelUnlock\)return\{x:COLS\*T-640,y:0\}/);
  assert.match(css, /@keyframes pesca-channel-unlock-shake/);
  assert.match(source, /clearTimeout\(game\.channelUnlockTimer\)/);
});
test("v52 amplia o jogo e posiciona mensagens longe do personagem", () => {
  assert.match(css, /\.ola-pesca\{--ink:[^}]*max-width:1080px/);
  assert.match(css, /\.pesca-stage\{position:relative;width:100%;aspect-ratio:10\/7;max-height:70vh/);
  assert.match(css, /@media\(min-width:769px\)[^{]*\{[^}]*[\s\S]*?\.pesca-stage\{max-height:720px\}/);
  assert.match(css, /\.pesca-message:not\(\.character-speech\)\{top:auto;right:10px;bottom:10px/);
  assert.match(css, /\.pesca-message:not\(\.character-speech\)\.message-top\{top:10px;bottom:auto\}/);
  assert.match(source, /function positionMessagePanel/);
  assert.match(source, /classList\.toggle\("message-top",messagePanelAtTop\(g\)\)/);
  assert.equal(core.messagePanelAtTop({ player: { x: 320, y: 64 }, canvas: { width: 640, height: 448 } }), false);
  assert.equal(core.messagePanelAtTop({ player: { x: 960, y: 608 }, canvas: { width: 640, height: 448 } }), true);
});
test("v53 renderiza corretamente o Dourado-do-rio no jogo e nas informações", () => {
  const riverGold = core.SPECIES.find(fish => fish.id === "dourado_rio");
  assert.equal(riverGold.image, "images/jogos/ola-pesca/dourado-rio-v50.png");
  assert.match(source, /--fish-custom:1/);
  assert.match(css, /\.fish-sprite\[style\*="--fish-custom:1"\]\{background-size:contain!important;background-position:center!important\}/);
  assert.doesNotMatch(css, /\.fish-sprite\[style\*="tucunare-"\]/);
  assert.match(source, /function prepareFishContext\(c,s\)\{c\.imageSmoothingEnabled=!!s\?\.image/);
  assert.match(source, /imageSmoothingQuality" in c\)c\.imageSmoothingQuality="high"/);
  assert.ok((source.match(/prepareFishContext\(c,s\)/g) || []).length >= 4);
});
test("v54 adiciona Piranha, restringe Pacu-CD aos píeres e melhora a experiência móvel", () => {
  const piranha = core.SPECIES.find(fish => fish.id === "piranha");
  const pacuCd = core.SPECIES.find(fish => fish.id === "pacu_cd");
  assert.equal(piranha.scientific, "Serrasalmus maculatus");
  assert.equal(piranha.image, "images/jogos/ola-pesca/piranha-v54.png");
  assert.equal(pacuCd.scientific, "Metynnis maculatus");
  assert.equal(pacuCd.image, "images/jogos/ola-pesca/pacu-cd-v54.png");
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/piranha-v54.png", import.meta.url)), true);
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/pacu-cd-v54.png", import.meta.url)), true);
  assert.equal(core.SPOTS.every(spot => !Object.hasOwn(spot.table, "pacu_cd")), true);
  assert.equal(Object.hasOwn(core.TRIBUTARY_SPOTS.river.table, "pacu_cd"), false);
  assert.equal(Object.hasOwn(core.TRIBUTARY_SPOTS.current.table, "pacu_cd"), false);
  assert.equal(Object.hasOwn(core.BRIDGE_SPOT.table, "pacu_cd"), false);
  assert.ok(core.SPOTS[0].table.piranha > core.SPOTS[2].table.piranha);
  assert.ok(core.TRIBUTARY_SPOTS.river.table.piranha > core.TRIBUTARY_SPOTS.current.table.piranha);
  assert.equal(core.isPacuCdPierZone({ zone: "represa" }, { x: 10 * 32, y: 9.5 * 32 }), true);
  assert.equal(core.isPacuCdPierZone({ zone: "represa" }, { x: 25 * 32, y: 15 * 32 }), false);
  assert.equal(core.isPacuCdPierZone({ zone: "tributario" }, { x: 11 * 32, y: 10.5 * 32 }), true);
  assert.equal(core.isPacuCdPierZone({ zone: "ponte" }, { x: 11 * 32, y: 10.5 * 32 }), false);
  assert.equal(core.pacuCdPierTable({ piau: 4 }).pacu_cd, 22);
  assert.match(css, /-webkit-user-select:none/);
  assert.match(css, /-webkit-touch-callout:none/);
  assert.match(css, /-webkit-tap-highlight-color:transparent/);
  assert.match(css, /\.pesca-stage\.golden-fish-impact/);
  assert.match(source, /speciesId==="tucunare_dourado"\)triggerGoldenFishImpact/);
  assert.match(source, /Agora você pode navegar para os outros mapas/);

  assert.equal(core.CHANNEL_UNLOCK_V54_DURATION, 3400);
});
test("v55 mostra limites comuns, extraordinários e recordes pessoais na ajuda", () => {
  const progress = core.emptyProgress();
  progress.records.piranha = { speciesId: "piranha", length: 32.1, weight: 0.82 };
  const help = core.fishLimitsHelp({ progress });
  assert.match(help, /data-help-page="sizes"/);
  assert.match(help, /Máximo comum/);
  assert.match(help, /Extraordinário/);
  assert.match(help, /Seu recorde/);
  assert.match(help, /Piranha/);
  assert.match(help, /32,1 cm/);
  assert.match(help, /40 cm/);
  assert.equal((help.match(/<article>/g) || []).length, core.SPECIES.length);
  assert.doesNotMatch(help, /pedra|canto inferior|local secreto do/i);
  assert.match(source, /data-help-tab="sizes"/);
  assert.match(css, /\.pesca-size-help>div\{display:grid/);
  assert.match(css, /@media\(max-width:600px\)\{\.pesca-help-tabs\{grid-template-columns:repeat\(2/);
  assert.equal(core.fishLimitValue(13.5), "13,5");
});
test("v56 abre fichas completas somente para espécies descobertas na PESCAdex", () => {
  const profiles = core.FISH_PROFILES;
  assert.equal(Object.keys(profiles).length, core.SPECIES.length);
  for (const fish of core.SPECIES) {
    const profile = core.fishProfileFor(fish.id);
    assert.ok(profile.habitat.length > 20);
    assert.ok(profile.fight.length > 3);
    assert.ok(profile.behavior.length > 20);
    assert.ok(profile.curiosity.length > 30);
  }
  const progress = core.emptyProgress();
  progress.records.piranha = { speciesId: "piranha", length: 31.4, weight: 0.7 };
  const piranha = core.SPECIES.find(fish => fish.id === "piranha");
  const markup = core.dexFishInfoMarkup({ progress }, piranha);
  assert.match(markup, /FICHA DA ESPÉCIE/);
  assert.match(markup, /Onde costuma ficar/);
  assert.match(markup, /Como briga na linha/);
  assert.match(markup, /Curiosidade real/);
  assert.match(markup, /31,4 cm/);
  assert.match(markup, /extraordinário até 40 cm/);
  assert.match(profiles.tilapia.curiosity, /fêmea.*ovos na boca/i);
  assert.match(profiles.tucunare_dourado.curiosity, /variante lendária criada para o CarloPesca/i);
  assert.match(source, /if\(!found\)return;article\.classList\.add\("clickable"\)/);
  assert.match(source, /data-dex-fish-info/);
  assert.match(source, /event\.key==="Escape"/);
  assert.match(css, /\.pesca-dex-fish-info\{position:fixed/);
  assert.match(css, /\.pesca-dex-grid article\.clickable/);
});
test("v57 exige acerto direto na pedra e limpa as dicas da ajuda", () => {
  assert.equal(core.GOLDEN_ROCK.zoneRadius, core.GOLDEN_ROCK.radius);
  assert.equal(core.isGoldenZone({ x: core.GOLDEN_ROCK.x + core.GOLDEN_ROCK.radius - 0.1, y: core.GOLDEN_ROCK.y }), true);
  assert.equal(core.isGoldenZone({ x: core.GOLDEN_ROCK.x + core.GOLDEN_ROCK.radius + 0.1, y: core.GOLDEN_ROCK.y }), false);
  assert.doesNotMatch(source, /só aparece ao lado da pequena pedra no canto inferior direito/);
  assert.doesNotMatch(source, /Piranhas preferem margens, canais e águas mais rasas/);
  assert.doesNotMatch(source, /Pacu-CD vive exclusivamente nas águas próximas dos píeres dos mapas da Represa e da Ilha/);
  assert.match(source, /pescadores fictícios nas margens e aperte A para conversar/);
  assert.match(source, /function isGoldenZone\(target\)\{return!!target&&Math\.hypot[^}]+<=GOLDEN_ROCK\.radius\}/);
});
test("v59 amplia a área da pedra e avisa antes da briga com o Dourado", () => {
  assert.equal(core.GOLDEN_ROCK.radius, 20);
  assert.equal(core.GOLDEN_ROCK.zoneRadius, 20);
  assert.equal(core.isGoldenZone({ x: core.GOLDEN_ROCK.x + 19.9, y: core.GOLDEN_ROCK.y }), true);
  assert.equal(core.isGoldenZone({ x: core.GOLDEN_ROCK.x + 20.1, y: core.GOLDEN_ROCK.y }), false);
  assert.match(source, /Acertou bem na cabeça, se prepare!/);
  assert.ok(source.indexOf('Acertou bem na cabeça, se prepare!') < source.indexOf('const battleV13=battle'));
});
test("v60 diversifica lanchas e refina ponte, veículos e personagens", () => {
  assert.equal(new Set(core.BRIDGE_BOATS.map(item => item.color)).size, core.BRIDGE_BOATS.length);
  assert.ok(core.BRIDGE_BOATS.every(item => /^#[0-9a-f]{6}$/i.test(item.color)));
  assert.ok(core.BRIDGE_BOATS.every(item => item.accent && item.cabin));
  assert.match(source, /function drawColoredFishingBoatV60/);
  assert.match(source, /function drawBridgeRailV60/);
  assert.match(source, /function drawBridgeFishingBayV60/);
  assert.match(source, /model="sedan"/);
  assert.match(source, /model:"pickup"/);
  assert.match(source, /function drawMainCharacterPixelV61/);
  assert.match(source, /drawDetailedFaceV60/);
});
test("v61 redesenha o protagonista em pixel art direcional", () => {
  assert.match(source, /function drawMainCharacterPixelV61/);
  assert.match(source, /seated=!!g\.player\.inBoat/);
  assert.match(source, /facing==="left"\|\|facing==="right"/);
  assert.match(source, /const back=facing==="up"/);
  assert.match(source, /c\.imageSmoothingEnabled=false/);
  assert.match(source, /g\.mode==="battle"\?Math\.round\(Math\.sin\(n\/85\)\*2\):0/);
});
test("v62 encaixa o pescador na lancha e uniformiza os personagens", () => {
  assert.match(source, /function drawPixelFisherV62/);
  assert.match(source, /function drawMainCharacterPixelV62/);
  assert.match(source, /function drawPlayerBoatForegroundV62/);
  assert.match(source, /drawMainCharacterSpriteV65\(c,g,n,cam\);drawHookAlertV65\(c,g,n,cam\);if\(g\.player\.inBoat\)drawPlayerBoatForegroundV66/);
  assert.match(source, /drawBoatForegroundV62\(c,position\.x,position\.y,facing,item\.color,item\.accent\)/);
  assert.ok(source.includes('drawShoreFisher=function(c,n,p)'));
  assert.ok(source.includes('drawTributaryGuest=function(c,guest,n)'));
  assert.ok(source.includes('drawBridgeFisher=function(c,x,y,side,color,n,offset)'));
});
test("v65 corrige poses, alerta a fisgada, destaca o gordão e refina lanchas", () => {
  assert.match(source, /FISHER_SPRITE="images\/jogos\/ola-pesca\/pescador-sprites-v3\.png"/);
  assert.match(source, /function fishermanFrameV65/);
  assert.match(source, /row:seated\?\(pulling\?3:2\):\(pulling\?1:0\)/);
  assert.match(source, /MAIN_FISHER_ROWS_V65=\[0,\.284,\.548,\.77,1\]/);
  assert.match(source, /NPC_FISHER_ROWS_V65=\[0,\.279,\.558,\.767,1\]/);
  assert.match(source, /sourceY=MAIN_FISHER_ROWS_V65\[frame\.row\]\*image\.naturalHeight/);
  assert.match(source, /sourceY=NPC_FISHER_ROWS_V65\[frame\.row\]\*image\.naturalHeight/);
  assert.match(source, /function drawHookAlertV65/);
  assert.match(source, /if\(g\.mode!==\"hooked\"\)return/);
  assert.match(source, /fillText\(\"!\",0,1\)/);
  assert.match(source, /build:"large"/);
  assert.match(source, /spriteIndex:4/);
  assert.match(source, /drawBoatForegroundV62=function/);
  assert.match(source, /const boatV65=boat/);
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/pescador-sprites-v3.png", import.meta.url)), true);
  assert.match(serviceWorker, /pescador-sprites-v3\.png/);
});
test("v66 usa lanchas modernas em quatro vistas e identifica a preta", () => {
  assert.match(source, /BOAT_SPRITE="images\/jogos\/ola-pesca\/lanchas-sprites-v1\.png"/);
  assert.match(source, /BOAT_SPRITE_RECTS_V66/);
  assert.match(source, /branca:\{right:\[19,186,517,131\]/);
  assert.match(source, /preta:\{right:\[19,629,516,132\]/);
  assert.match(source, /function boatSpriteImageV66/);
  assert.match(source, /function drawBoatSpriteV66/);
  assert.match(source, /function drawBoatWakeV66/);
  assert.match(source, /function drawPlayerBoatForegroundV66/);
  assert.match(source, /strokeText\("Parana Fishing",0,9\)/);
  assert.match(source, /fillText\("Parana Fishing",0,9\)/);
  assert.match(source, /side\?100:44/);
  assert.match(source, /side\?36:96/);
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/lanchas-sprites-v1.png", import.meta.url)), true);
  assert.match(serviceWorker, /lanchas-sprites-v1\.png/);
});test("v67 sincroniza a puxada e renova a Ilha do Churrasco", () => {
  assert.match(source, /NPC_FISHER_SPRITE="images\/jogos\/ola-pesca\/pescadores-ficticios-sprites-v3\.png"/);
  assert.match(source, /const animation=g\.mode==="battle"\?g\.cast\?\.reelAnimation:null/);
  assert.match(source, /amount:Math\.sin\(progress\*Math\.PI\)/);
  assert.match(source, /retreat=Math\.round\(6\*phase\.amount\)/);
  assert.match(source, /width:60,height:60,y:-49/);
  assert.deepEqual(Array.from(core.TRIBUTARY_ISLAND_TREES, tree => tree[2]), [1.02, .94, 1.06]);
  assert.match(core.TRIBUTARY_GUESTS[0].joke, /jaú/i);
  assert.match(core.TRIBUTARY_GUESTS[0].joke, /balança pediu demissão/i);
  assert.match(core.TRIBUTARY_GUESTS[1].joke, /piranha/i);
  assert.match(source, /drawTributaryBigGrass=function/);
  assert.match(source, /count:17,color:"#3f8244"/);
  assert.match(source, /function drawIslandBrickBarbecueV67/);
  assert.match(source, /for\(const meat of/);
  assert.match(source, /const drawTributaryMapV67=drawTributaryMap/);
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/pescadores-ficticios-sprites-v3.png", import.meta.url)), true);
  assert.match(serviceWorker, /pescadores-ficticios-sprites-v3\.png/);
});
test("v71 separa os elencos e mantém seis pescadores na margem verde", () => {
  assert.match(source, /MAP1_FISHER_SPRITE="images\/jogos\/ola-pesca\/pescadores-mapa1-sprites-v1\.png"/);
  assert.match(source, /MAP1_FISHER_RECTS_V70=\[\{x:46,y:112,w:395,h:747\}/);
  assert.match(source, /function drawMapOneFisherSpriteV70/);
  assert.equal(core.SHORE_FISHERS.length, 7);
  assert.deepEqual(Array.from(core.SHORE_FISHERS, fisher => fisher.spriteSet), ["classic", "map1", "classic", "map1", "map1", "map1", "carlopesca"]);
  assert.deepEqual(Array.from(core.SHORE_FISHERS, fisher => fisher.spriteIndex), [0, 1, 3, 2, 0, 3, undefined]);
  assert.equal(core.SHORE_FISHERS[3].child, true);
  assert.ok(core.SHORE_FISHERS.every(fisher => core.MAP[Math.floor(fisher.y / 32)][Math.floor(fisher.x / 32)] !== "W"));
  assert.ok(core.SHORE_FISHERS.every(fisher => fisher.x / 32 <= 5.8 || fisher.x / 32 >= 29.7));
  assert.equal(core.TRIBUTARY_GUESTS.length, 2);
  assert.equal(core.TRIBUTARY_GUESTS[0].spriteSet, "legacy");
  assert.equal(core.TRIBUTARY_GUESTS[0].build, "large");
  assert.match(core.TRIBUTARY_GUESTS[0].joke, /balança pediu demissão/i);
  assert.equal(core.TRIBUTARY_GUESTS[1].spriteSet, "classic");
  assert.equal(core.TRIBUTARY_GUESTS[1].spriteIndex, 1);
  assert.match(source, /drawFictionalFisherV64=drawLegacyFictionalFisherV69/);
  assert.match(source, /p\.spriteSet==="classic"\?drawReferenceFisherSpriteV69/);
  assert.match(source, /drawHeight=child\?48:height/);
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/pescadores-mapa1-sprites-v1.png", import.meta.url)), true);
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/pescadores-referencias-sprites-v2.png", import.meta.url)), true);
  assert.match(serviceWorker, /pescadores-mapa1-sprites-v1\.png/);
  assert.match(serviceWorker, /pescadores-referencias-sprites-v2\.png/);
});
test("v72 mantém nove identidades exclusivas no mapa 3 e reserva o gordo à ilha", () => {
  const identities = Array.from(core.BRIDGE_FISHER_IDENTITIES_V72);
  assert.equal(core.BRIDGE_BOATS.length, 5);
  assert.equal(identities.length, 9);
  assert.equal(new Set(identities).size, 9);
  assert.equal(identities.includes(4), false);
  assert.deepEqual(identities.slice(0, 7), [0, 1, 2, 3, 5, 6, 7]);
  assert.deepEqual(identities.slice(7), ["river_guide", "gray_veteran"]);
  assert.equal(core.TRIBUTARY_GUESTS.filter(guest => guest.spriteIndex === 4).length, 1);
  assert.equal(core.TRIBUTARY_GUESTS.find(guest => guest.spriteIndex === 4)?.build, "large");
  assert.equal(core.SHORE_FISHERS.some(fisher => fisher.spriteIndex === 4), false);
  assert.match(source, /function drawBridgeIdentityV72/);
  assert.match(source, /rosterIndex=Math\.max\(0,BRIDGE_BOATS\.indexOf\(item\)\)/);
  assert.match(source, /rosterIndex=5\+Math\.max\(0,positions\.indexOf\(offset\)\)/);
  assert.match(source, /identity==="river_guide"/);
  assert.match(source, /"gray_veteran"/);
});

test("v73 diferencia a Piracanjuba e reorganiza personagens e cenário", () => {
  const piracanjuba = core.SPECIES.find(fish => fish.id === "piracanjuba");
  const pacu = core.SPECIES.find(fish => fish.id === "pacu");
  assert.equal(piracanjuba.image, "images/jogos/ola-pesca/piracanjuba-v73.png");
  assert.notEqual(piracanjuba.image, pacu.image);
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/piracanjuba-v73.png", import.meta.url)), true);
  assert.match(serviceWorker, /piracanjuba-v73.png/);
  assert.deepEqual(Array.from(core.TRIBUTARY_GUESTS, guest => guest.name), ["Gordo", "Felipe"]);
  assert.deepEqual(Array.from(core.SHORE_FISHERS, fisher => fisher.name), ["Gustavinho", "Duda", "Ção", "Yas", "Zé", "Jurandir", "Neto Saad"]);
  assert.equal(core.TRIBUTARY_GUEST_ROUTES_V73.length, 2);
  assert.ok(core.TRIBUTARY_GUEST_ROUTES_V73.every(route => route.length >= 8));
  assert.ok(core.TRIBUTARY_GUEST_ROUTES_V73.every(route => Math.max(...Array.from(route, point => point[0])) - Math.min(...Array.from(route, point => point[0])) > 6));
  assert.deepEqual(Array.from(core.BRIDGE_FISHER_NAMES_V73), ["Nando", "Beto", "Tiago", "Marcos", "Renato", "Toninho", "Valdir", "Chico do Rio", "Seu Ari"]);
  assert.equal(new Set(core.BRIDGE_FISHER_NAMES_V73).size, 9);
  assert.ok(source.includes('entry.guest.name+": "+entry.guest.joke'));
  assert.ok(source.includes('entry.fisher.name+": "+entry.hint'));
  assert.ok(source.includes('drawFictionalRodV74(c,dir'));
  assert.ok(source.includes('drawFictionalRodV74(c,side'));
  assert.ok(!source.includes('c.scale(1.12,1.12)'));
  assert.equal(core.SPONSOR_SLOTS[5].x, 31 * 32);
  assert.ok(core.SPONSOR_SLOTS.slice(5, 10).every(slot => slot.x === 31 * 32));
  assert.equal(core.SNAG.x, 18 * 32);
  assert.equal(core.SNAG.y, 2.8 * 32);
  assert.match(panel, /numero: 903/);
  assert.match(panel, /label: "v910"/);
  assert.match(serviceWorker, /ola-studio-mvp-v957/);
});

test("v74 preserva proporções, encaixa as varas nas mãos e mantém árvores em terra", () => {
  assert.deepEqual(Array.from(core.SHORE_FISHERS, fisher => fisher.name), ["Gustavinho", "Duda", "Ção", "Yas", "Zé", "Jurandir", "Neto Saad"]);
  assert.ok(source.includes("drawWidth=Math.min(width,height*sourceWidth/sourceHeight)"));
  assert.ok(source.includes("drawWidth=Math.min(width,drawHeight*rect.w/sourceHeight)"));
  assert.ok(source.includes("drawWidth=Math.min(width,drawHeight*rect.w/rect.h)"));
  assert.ok(source.includes("function drawFictionalRodV74"));
  assert.ok(source.includes("const gripX=side*12,gripY=-4"));
  assert.ok(source.includes("c.arc(gripX,gripY,2.7"));
  const rightTrees = [[29.15, 7.35], [29.15, 10.55], [29.15, 13.75], [28.35, 16.85]];
  for (const [x, y] of rightTrees) {
    assert.notEqual(core.MAP[Math.floor(y)]?.[Math.floor(x)], "W");
  }
  assert.match(panel, /numero: 903/);
  assert.match(panel, /label: "v910"/);
  assert.match(serviceWorker, /2026-10-21-ola-studio-mvp-v957/);
});
test("v75 senta os pescadores no barranco e renova as identidades da ponte", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.match(source, /BRIDGE_EXTRA_FISHER_SPRITE="images\/jogos\/ola-pesca\/pescadores-ponte-extras-v77\.png"/);
  assert.match(source, /function drawBankSeatBaseV75/);
  assert.match(source, /function drawMapOneSeatedFisherV75/);
  assert.match(source, /function drawPlantedRodV75/);
  assert.match(source, /seated:true,width:p\.child\?38:44/);
  assert.match(source, /holdingRod:false/);
  assert.match(source, /function drawBridgeExtraFisherV77/);
  assert.match(source, /BRIDGE_EXTRA_FISHER_RECTS_V77=\{river_guide:/);
  assert.match(source, /drawBridgeExtraFisherV77\(c,identity,options\)\|\|drawBridgeIdentityV75Fallback/);
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/pescadores-ponte-extras-v77.png", import.meta.url)), true);
  assert.match(serviceWorker, /pescadores-ponte-extras-v77\.png/);
  assert.match(panel, /numero: 903/);
  assert.match(panel, /label: "v910"/);
  assert.match(serviceWorker, /2026-10-21-ola-studio-mvp-v957/);
});
test("v76 mostra pernas e pés dos pescadores sentados em bancos", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.match(source, /function drawFishingBenchV76/);
  assert.match(source, /fillRect\(-21,-13,42,6\)/);
  assert.match(source, /fillRect\(-22,1,44,7\)/);
  assert.match(source, /function drawVisibleSeatedLegsV76/);
  assert.match(source, /c\.fillRect\(11,15,11,6\)/);
  assert.match(source, /drawVisibleSeatedLegsV76\(c,dir,\{child:!!p\.child,woman:!!p\.gender,pantsColor:p\.pantsColor,shoeColor:p\.shoeColor,accentColor:p\.legAccent\}\);drawPlantedRodV75/);
  assert.match(source, /const baseX=side\*27,baseY=17/);
  assert.match(panel, /numero: 903/);
  assert.match(panel, /label: "v910"/);
  assert.match(serviceWorker, /2026-10-21-ola-studio-mvp-v957/);
});
test("v77 iguala os dois pescadores inferiores ao padrão visual dos superiores", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.match(source, /BRIDGE_EXTRA_FISHER_SPRITE="images\/jogos\/ola-pesca\/pescadores-ponte-extras-v77\.png"/);
  assert.match(source, /BRIDGE_EXTRA_FISHER_RECTS_V77=\{river_guide:\{x:128,y:55,w:219,h:407\},gray_veteran:\{x:427,y:55,w:219,h:407\}\}/);
  assert.match(source, /function drawBridgeExtraFisherV77\(c,identity,\{facing="right",seated=false,width=68,height=68,y=-51\}=\{\}\)/);
  assert.match(source, /drawWidth=Math\.min\(width,drawHeight\*rect\.w\/sourceHeight\)/);
  assert.match(source, /if\(Number\.isInteger\(identity\)\)return drawBridgeIdentityV75Fallback/);
  assert.deepEqual(Array.from(core.BRIDGE_FISHER_IDENTITIES_V72).slice(7), ["river_guide", "gray_veteran"]);
  assert.equal(fs.existsSync(new URL("../images/jogos/ola-pesca/pescadores-ponte-extras-v77.png", import.meta.url)), true);
  assert.match(serviceWorker, /pescadores-ponte-extras-v77\.png/);
  assert.doesNotMatch(serviceWorker, /pescadores-ponte-extras-v75\.png/);
  assert.match(panel, /numero: 903/);
  assert.match(panel, /label: "v910"/);
  assert.match(serviceWorker, /2026-10-21-ola-studio-mvp-v957/);
});
test("v78 encaixa as varas nas mãos e individualiza as pernas sentadas", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.match(source, /function drawBridgeHeldRodV78/);
  assert.match(source, /gripX=side\*15,gripY=-7,buttX=side\*7,buttY=-4/);
  assert.match(source, /c\.arc\(side\*9,-6,2\.7/);
  assert.match(source, /c\.arc\(gripX,gripY,2\.9/);
  assert.match(source, /drawBridgeHeldRodV78\(c,side,\{bend,identity,lineX:side\*65,lineY:19\}\)/);
  assert.match(source, /SHORE_FISHER_LEG_PALETTES_V78=\[/);
  assert.equal(new Set(Array.from(core.SHORE_FISHERS, fisher => fisher.pantsColor)).size, 6);
  assert.equal(new Set(Array.from(core.SHORE_FISHERS, fisher => fisher.shoeColor)).size, 6);
  assert.ok(core.SHORE_FISHERS.every(fisher => fisher.legAccent));
  assert.match(source, /function drawVisibleSeatedLegsV76\(c,side,\{child=false,woman=false,pantsColor=null,shoeColor=null,accentColor=null\}/);
  assert.match(source, /pantsColor:p\.pantsColor,shoeColor:p\.shoeColor,accentColor:p\.legAccent/);
  assert.match(panel, /numero: 903/);
  assert.match(panel, /label: "v910"/);
  assert.match(serviceWorker, /2026-10-21-ola-studio-mvp-v957/);
});
test("v28 protege configurações e arquivos do ranking para o Master", () => {
  const fishingRules = rules.rules.jogos.olaPesca;
  assert.match(fishingRules.config[".write"], /master/);
  assert.match(fishingRules.rankingArchives[".write"], /master/);
  assert.equal(fishingRules.ranking[".write"], true);
  assert.equal(fishingRules.championships.$championshipId.participants[".write"], true);
  assert.equal(fishingRules.championships.$championshipId.ranking[".write"], true);
  assert.equal(fishingRules.championships.$championshipId.stages.$stageId.ranking[".write"], true);
});
test("v80 restaura o modelo visual dos personagens da v71", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.match(source, /v80: restaura o modelo visual dos pescadores da v71/);
  assert.match(source, /function bridgeLegacyIdentityV80/);
  assert.match(source, /drawLegacyFictionalFisherV69\(c,bridgeLegacyIdentityV80\(identity\),options\)/);
  assert.match(source, /guest\.spriteSet==="legacy"\?drawLegacyFictionalFisherV69/);
  assert.match(source, /drawReferenceFisherSpriteV69\(c,index,options\)/);
  assert.match(source, /p\.spriteSet==="classic"\?drawReferenceFisherSpriteV69/);
  assert.match(source, /drawMapOneSeatedFisherV75\(c,index/);
  assert.match(source, /drawFictionalRodV74\(c,side,\{tipDistance:44/);
  assert.match(source, /drawBridgeHeldRodV78\(c,side,\{bend,identity/);
  assert.doesNotMatch(source, /PHOTO_FISHER_SPRITE_V79/);
  assert.doesNotMatch(source, /CREATED_FISHER_SPRITE_V79/);
  assert.doesNotMatch(serviceWorker, /pescadores-referencias-v79\.png/);
  assert.doesNotMatch(serviceWorker, /pescadores-criados-v79\.png/);
  assert.match(panel, /numero: 903/);
  assert.match(panel, /label: "v910"/);
  assert.match(serviceWorker, /2026-10-21-ola-studio-mvp-v957/);
});
test("v81 separa pescadores, calçadas e tráfego no mapa 3", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.equal(core.BRIDGE_SIDEWALK_WIDTH_V81, 28);
  const identities = Array.from(core.BRIDGE_VISUAL_IDENTITIES_V81);
  assert.equal(identities.length, 9);
  assert.equal(new Set(identities).size, 9);
  assert.match(source, /if\(Number\.isInteger\(identity\)\)return drawLegacyFictionalFisherV69/);
  assert.match(source, /drawBridgeExtraFisherV77\(c,identity,options\)/);
  assert.match(source, /function drawBridgeRodInHandsV81/);
  assert.match(source, /rearHandX=side\*8,rearHandY=-5,frontHandX=side\*13,frontHandY=-2/);
  assert.match(source, /drawBridgeRodInHandsV81\(c,side,\{tipDistance:44/);
  assert.match(source, /drawBridgeRodInHandsV81\(c,side,\{bend,lineX:side\*65,lineY:19\}\)/);
  assert.match(source, /function drawBridgeSidewalkV81/);
  assert.match(source, /drawBridgeSidewalkV81\(c,x,height,-1\);drawBridgeSidewalkV81\(c,x\+width,height,1\)/);
  assert.match(source, /lane:31/);
  assert.match(source, /lane:97/);
  assert.match(source, /x-walk\/2,8\.5\*T/);
  assert.match(source, /x\+width\+walk\/2,10\.7\*T/);
  assert.match(panel, /numero: 903/);
  assert.match(panel, /label: "v910"/);
  assert.match(serviceWorker, /2026-10-21-ola-studio-mvp-v957/);
});
test("v82 corrige os nomes de Ção e Yas", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.equal(core.SHORE_FISHERS[2].name, "Ção");
  assert.equal(core.SHORE_FISHERS[2].gender, "woman");
  assert.equal(core.SHORE_FISHERS[3].name, "Yas");
  assert.equal(core.SHORE_FISHERS[3].child, true);
  assert.match(panel, /numero: 903/);
  assert.match(panel, /label: "v910"/);
  assert.match(panel, /data: "2026-10-21"/);
  assert.match(serviceWorker, /2026-10-21-ola-studio-mvp-v957/);
});
test("v83 inicializa o marcador de novidades no Acesso rápido", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.match(site, /function inicializarAvisoNovidadesCidade\(\)/);
  assert.match(site, /if \(!botoesNovidadesCidade\(\)\.length\) return;/);
  assert.match(site, /carregarNovidadesCidade\(\)\.catch/);
  assert.match(site, /inicializarAvisoNovidadesCidade\(\);/);
  assert.match(site, /button\.classList\.add\("tem-novidades-novas"\)/);
  assert.match(html, /data-home-quick-action="novidades"/);
  assert.match(siteCss, /\.home-quick-actions \[data-home-quick-action="novidades"\] \.novidades-alert-badge/);
  assert.match(siteCss, /top: -10px/);
  assert.match(panel, /numero: 903/);
  assert.match(panel, /label: "v910"/);
  assert.match(panel, /data: "2026-10-21"/);
  assert.match(serviceWorker, /2026-10-21-ola-studio-mvp-v957/);
});
test("v84 alinha o marcador no canto superior direito do botão Novidades", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.match(siteCss, /\.home-quick-actions \[data-home-quick-action="novidades"\],\s*\.home-quick-actions \[data-home-quick-action="promocoes"\] \{\s*overflow: visible/);
  assert.match(siteCss, /\.home-quick-actions \[data-home-quick-action="novidades"\] \.novidades-alert-badge,\s*\.home-quick-actions \[data-home-quick-action="promocoes"\] \.promocoes-alert-badge \{\s*top: -10px;\s*right: -10px;\s*z-index: 5/);
  assert.match(panel, /numero: 903/);
  assert.match(panel, /label: "v910"/);
  assert.match(panel, /data: "2026-10-21"/);
  assert.match(serviceWorker, /2026-10-21-ola-studio-mvp-v957/);
});

test("v85 adiciona acompanhamento de clientes exclusivo do Admin Master", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.match(panelHtml, /data-view="acompanhamentoClientes" data-master="true"/);
  assert.match(panelHtml, /id="acompanhamentoClientesView"/);
  assert.match(panelHtml, /id="clientWorkflowBoard"/);
  assert.match(panelHtml, /Clientes com acesso/);
  assert.match(panelHtml, /Clientes para visitar e criar acesso/);
  assert.match(panel, /getPanelSnapshot\("acompanhamentoClientes\/tarefas", \{ enabled: isMaster\(\) \}\)/);
  assert.match(panel, /function clientWorkflowPaidClients\(\)/);
  assert.match(panel, /financeClientFilterStatus\(client\) === "pago"/);
  assert.match(panel, /function clientWorkflowNoAccessClients\(\)/);
  assert.match(panel, /normalizeName\(client\.tipoCliente \|\| client\.tipo \|\| ""\) !== "institucional"/);
  assert.match(panel, /function clientWorkflowLastLogin\(user = \{\}\)/);
  assert.match(panel, /log\.action === "Login"/);
  assert.match(panel, /acompanhamentoClientes\/tarefas\//);
  assert.match(panel, /if \(viewName === "acompanhamentoClientes"\) return isMaster\(\)/);
  assert.match(panelCss, /\/\* Client workflow v869 \*\//);
  assert.equal(rules.rules.acompanhamentoClientes[".read"].includes("master"), true);
  assert.equal(rules.rules.acompanhamentoClientes[".write"].includes("master"), true);
  assert.match(panel, /numero: 903/);
  assert.match(panel, /label: "v910"/);
  assert.match(panel, /data: "2026-10-21"/);
  assert.match(serviceWorker, /2026-10-21-ola-studio-mvp-v957/);
});
test("v86 acrescenta histórico, comentários e ciclo seguro ao acompanhamento", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.match(panelHtml, /id="clientWorkflowDueSoonCount"/);
  assert.match(panel, /function clientWorkflowHistoryEntries\(task = \{\}\)/);
  assert.match(panel, /function addClientWorkflowComment\(taskId\)/);
  assert.match(panel, /Comentário ao mover para/);
  assert.match(panel, /\["history\/" \+ entry\.id\]/);
  assert.match(panel, /task\.status !== "concluido"/);
  assert.match(panel, /function duplicateClientWorkflowTask\(taskId\)/);
  assert.match(panel, /Novo ciclo criado em A organizar/);
  assert.match(panel, /function clientWorkflowTaskIsDueSoon\(task = \{\}\)/);
  assert.match(panel, /clientWorkflowDueSoonCount/);
  assert.match(panelCss, /\/\* Client workflow v869 \*\//);
  assert.match(panel, /numero: 903/);
  assert.match(panel, /label: "v910"/);
  assert.match(serviceWorker, /2026-10-21-ola-studio-mvp-v957/);
});
test("v87 gera roteiro imprimível para visitas e novos acessos", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.match(panelHtml, /data-client-workflow-print-visits/);
  assert.match(panelHtml, /Gerar lista para visitas/);
  assert.match(panel, /function printClientWorkflowVisitList\(\)/);
  assert.match(panel, /function clientWorkflowVisitListAddress\(client = \{\}\)/);
  assert.match(panel, /function clientWorkflowVisitListPlan\(clientId\)/);
  assert.match(panel, /normalizeClientContactDetails\(client\)/);
  assert.match(panel, /Roteiro de visitas e novos acessos/);
  assert.match(panel, /Visitado/);
  assert.match(panel, /Usuário criado/);
  assert.match(panel, /Imprimir ou salvar em PDF/);
  assert.match(panel, /printClientWorkflowVisitList\(\)/);
  assert.match(panelCss, /\/\* Client workflow v869 \*\//);
  assert.match(panel, /numero: 903/);
  assert.match(panel, /label: "v910"/);
  assert.match(serviceWorker, /2026-10-21-ola-studio-mvp-v957/);
});

test("v89 mostra a quantidade de promoções novas ou reativadas no Acesso rápido", () => {
  assert.equal(core.FISHING_MAP_VERSION, 130);
  assert.match(html, /data-home-quick-action="promocoes"/);
  assert.match(site, /const PROMOCOES_CIDADE_ESTADO_KEY = "ola_carlopolis_promocoes_alerta_v1"/);
  assert.match(site, /function sincronizarAvisoPromocoesCidade\(\{ marcarComoVistas = false \} = \{\}\)/);
  assert.match(site, /const ficouAtivaAgora = !estadoAnterior\.ativos\[chave\]/);
  assert.match(site, /estadoAnterior\.ativos\[chave\] !== versao/);
  assert.match(site, /estadoAnterior\.pendentes\[chave\]/);
  assert.match(site, /renderAvisoPromocoesCidade\(Object\.keys\(pendentes\)\.length\)/);
  assert.match(site, /function marcarPromocoesCidadeComoVistas\(\)/);
  assert.match(site, /function mostrarPromocoes[\s\S]{0,140}marcarPromocoesCidadeComoVistas\(\)/);
  assert.match(site, /ADMIN_CLIENTES_LOADED = true;\s+sincronizarAvisoPromocoesCidade\(\)/);
  assert.match(siteCss, /\.tem-promocoes-novas \.promocoes-alert-badge/);
  assert.match(siteCss, /\[data-home-quick-action="promocoes"\] \{\s*overflow: visible/);
  assert.match(siteCss, /\[data-home-quick-action="promocoes"\] \.promocoes-alert-badge/);
  assert.match(panel, /numero: 903/);
  assert.match(panel, /label: "v910"/);
  assert.match(panel, /data: "2026-10-21"/);
  assert.match(serviceWorker, /2026-10-21-ola-studio-mvp-v957/);
});
