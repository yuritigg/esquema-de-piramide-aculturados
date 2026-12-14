// Testes das regras. Rode com: node --test testes/*.test.js
const test = require("node:test");
const assert = require("node:assert");
const L = require("../js/logica.js");

const jog = (nivel, checkpoint = 0) => ({ ...L.novoJogador("x", "X", 1), nivel, checkpoint });
function responder(j, acertou) {
  const r = L.calcularResultado(j, acertou);
  L.aplicarResultado(j, r, acertou);
  return r;
}

test("acertar sobe um nível e marca checkpoint ao chegar no 6, 9 e 12", () => {
  const j = jog(5);
  const r = responder(j, true);
  assert.deepStrictEqual([r.tipo, r.para, r.checkpointNovo, j.checkpoint], ["subiu", 6, true, 6]);
  j.nivel = 8; responder(j, true); assert.strictEqual(j.checkpoint, 9);
  j.nivel = 11; responder(j, true); assert.strictEqual(j.checkpoint, 12);
});

test("errar desce um nível", () => {
  const j = jog(5);
  assert.strictEqual(responder(j, false).tipo, "desceu");
  assert.strictEqual(j.nivel, 4);
});

test("errar no nível 1 continua no 1", () => {
  const j = jog(1);
  const r = responder(j, false);
  assert.deepStrictEqual([r.tipo, j.nivel], ["ficou", 1]);
});

test("no checkpoint, errar trava; acima dele, desce até o checkpoint", () => {
  const j = jog(6, 6);
  assert.strictEqual(responder(j, false).tipo, "travou");
  assert.strictEqual(j.nivel, 6);
  j.nivel = 7;
  responder(j, false); assert.strictEqual(j.nivel, 6);
  responder(j, false); assert.strictEqual(j.nivel, 6);
});

test("errar no 15 desce para o 14; acertar no 15 vence", () => {
  const a = jog(15, 12);
  responder(a, false); assert.strictEqual(a.nivel, 14);
  const b = jog(15, 12);
  assert.strictEqual(responder(b, true).tipo, "venceu");
});

test("ordem da rodada: do nível mais baixo para o mais alto, agrupando empatados", () => {
  const js = [{ id: "a", nivel: 4 }, { id: "b", nivel: 2 }, { id: "c", nivel: 4 }];
  assert.deepStrictEqual(L.montarFila(js), [{ nivel: 2, jogadores: ["b"] }, { nivel: 4, jogadores: ["a", "c"] }]);
});

test("sorteio não repete na partida, prefere inéditas e cai para nível vizinho", () => {
  const banco = [{ id: "1", nivel: 3 }, { id: "2", nivel: 3 }, { id: "3", nivel: 2 }];
  const rnd = () => 0;
  assert.strictEqual(L.sortearPergunta(banco, 3, [], ["1"], rnd).id, "2");
  assert.strictEqual(L.sortearPergunta(banco, 3, ["2"], ["1"], rnd).id, "1");
  assert.strictEqual(L.sortearPergunta(banco, 3, ["1", "2"], [], rnd).id, "3");
});

test("50/50 elimina duas erradas e nunca a certa", () => {
  for (let k = 0; k < 50; k++) {
    const e = L.escolherCinquenta({ correta: 2 }, Math.random);
    assert.strictEqual(e.length, 2);
    assert.ok(!e.includes(2));
  }
});
