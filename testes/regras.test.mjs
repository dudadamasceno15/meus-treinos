// Rodar com: node --test testes/
import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../js/regras.js';
import { EXERCICIOS, TREINOS, AGENDA_PADRAO, PLANO_CORRIDA, REFEICOES, TROCAS, SERIES, VERSAO } from '../js/conteudo.js';
import { VIDEOS } from '../js/videos.js';

const HOJE = '2027-03-01';
let c = 0;
const forca = (dias, valor, como, id = 'legpress', series = 3) => ({ id: `x${++c}`, tipo: 'A', criadoEm: ++c, data: R.somarDias(HOJE, -dias), exercicios: [{ id, feito: true, valor, como, series }] });
const dica = (ss, id = 'legpress', op) => R.dicaDeCarga(id, ss, HOJE, op);

test('conteúdo completo', () => {
  assert.equal(Object.keys(EXERCICIOS).length, 22);
  for (const t of Object.values(TREINOS)) for (const id of t.exercicios ?? []) assert.ok(EXERCICIOS[id], id);
  for (const id of Object.keys(EXERCICIOS)) assert.match(VIDEOS[id].id, /^[\w-]{11}$/);
  for (const r of REFEICOES) for (const o of r.opcoes) for (const i of o) if (i.g) assert.ok(TROCAS[i.g].includes(i.t), i.t);
});

test('números com vírgula', () => {
  assert.equal(R.lerNumero('32,5'), 32.5);
  for (const x of ['', 'abc', '-3', '1,2,3', '5kg']) assert.equal(R.lerNumero(x), null);
});

test('3 séries em todos, com foco em costas, pernas e braços', () => {
  assert.equal(SERIES, 3);
  assert.deepEqual([TREINOS.A, TREINOS.B, TREINOS.C].map((t) => t.exercicios.length), [6, 7, 7]);
  const ids = [TREINOS.A, TREINOS.B, TREINOS.C].flatMap((t) => t.exercicios);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(dica([forca(14, 20, 'medida'), forca(7, 20, 'medida')]).tipo, 'subir', 'depois da adaptação pode subir');
});

test('meta de água', () => {
  const e = (mais = {}) => ({ pesos: [{ data: HOJE, kg: 46 }], agenda: AGENDA_PADRAO, sessoes: [], agua: { registros: {}, meta: null }, ...mais });
  assert.deepEqual(R.metaAgua(e(), '2027-03-06'), { base: 1600, extra: 0, total: 1600 }); // sábado
  assert.equal(R.metaAgua(e(), '2027-03-01').total, 1900); // musculação
  assert.equal(R.metaAgua(e(), '2027-03-02').total, 2100); // corrida
  assert.equal(R.metaAgua(e({ pesos: [{ data: HOJE, kg: 52 }] }), '2027-03-06').total, 1800);
  assert.equal(R.metaAgua(e({ agua: { registros: {}, meta: 2000 } }), '2027-03-02').total, 2500);
  assert.equal(R.metaAgua(e({ sessoes: [{ data: '2027-03-06', tipo: 'R1' }] }), '2027-03-06').total, 2100, 'treino fora do dia também conta');
  const d = R.aguaDoDia(e({ agua: { registros: { '2026-03-01': { goles: [500, 1100], meta: 1600 } }, meta: null } }), '2026-03-01');
  assert.deepEqual([d.total, d.bateu, d.meta], [1600, true, 1600]);
});

test('dicas de carga', () => {
  assert.equal(dica([]).tipo, 'inicio');
  assert.equal(dica([forca(7, 20, 'facil', 'legpress', 2)]).tipo, 'manter', 'adaptação não sobe');
  assert.equal(dica([forca(14, 20, 'facil', 'legpress', 2), forca(7, 20, 'facil', 'legpress', 2)]).tipo, 'manter', 'primeiro sobe as séries');
  const base = [forca(28, 25, 'medida'), forca(21, 25, 'medida'), forca(14, 27.5, 'medida')];
  assert.deepEqual([dica([...base, forca(7, 30, 'medida')]).tipo, dica([...base, forca(7, 30, 'medida')]).valor], ['subir', 32.5]);
  assert.equal(dica([...base, forca(7, 30, 'dificil')]).valor, 30);
  assert.equal(dica([...base, forca(7, 30, 'nao')]).valor, 30);
  assert.equal(dica([...base, forca(10, 30, 'nao'), forca(7, 30, 'nao')]).valor, 25);
  assert.equal(dica([...base, forca(7, 30, null)]).tipo, 'manter');
  assert.equal(dica([forca(60, 30, 'medida'), forca(50, 30, 'medida'), forca(20, 30, 'medida')]).valor, 25);
  assert.equal(dica([forca(60, 30, 'medida'), forca(50, 30, 'medida'), forca(40, 30, 'medida')]).valor, 22.5);
  const travada = [28, 21, 14, 7].map((d) => forca(d, 30, 'dificil'));
  assert.match(dica(travada).motivo, /4 treinos/);
  assert.match(dica(travada, 'legpress', { pesoParado: true }).motivo, /refeições/);
});

test('peso do corpo e tempo não passam dos limites', () => {
  const p = [21, 14, 7].map((d) => forca(d, 60, 'facil', 'prancha'));
  assert.equal(dica(p, 'prancha').tipo, 'topo');
  assert.equal(dica([forca(14, 0, 'nao', 'afundo'), forca(7, 0, 'nao', 'afundo')], 'afundo').valor, 0);
  assert.equal(dica([forca(21, 58, 'facil', 'prancha'), forca(14, 58, 'facil', 'prancha'), forca(7, 58, 'facil', 'prancha')], 'prancha').valor, 60);
});

test('ritmo de peso', () => {
  const p = (...xs) => xs.map(([d, kg]) => ({ data: R.somarDias(HOJE, -d), kg }));
  assert.equal(R.analisePeso(p([0, 46]), HOJE, 52).status, 'poucos');
  assert.equal(R.analisePeso(p([28, 46], [0, 47]), HOJE, 52).status, 'bom');
  assert.equal(R.analisePeso(p([28, 46], [0, 46]), HOJE, 52).status, 'parado');
  assert.equal(R.analisePeso(p([28, 46], [0, 45]), HOJE, 52).status, 'caindo');
  assert.equal(R.analisePeso(p([28, 46], [0, 50]), HOJE, 52).status, 'rapido');
  assert.equal(R.analisePeso(p([28, 46], [0, 52]), HOJE, 52).status, 'meta');
  assert.equal(R.progressoPeso(49, 46, 52), 0.5);
  assert.equal(R.progressoPeso(45, 46, 52), 0);
});

test('plano de corrida progride até 5 km', () => {
  assert.equal(PLANO_CORRIDA.length, 10);
  const trote = (s, t) => R.etapasCorrida(s, t).filter((e) => e.tipo === 'trote').reduce((a, e) => a + e.seg, 0) / 60;
  for (let s = 2; s <= 9; s++) assert.ok(trote(s, 'R2') >= trote(s - 1, 'R2'), `semana ${s}`);
  for (let s = 1; s <= 10; s++) for (const t of ['R1', 'R2']) {
    const e = R.etapasCorrida(s, t);
    assert.equal(e[0].tipo, 'aquecer');
    assert.equal(e.at(-1).tipo, 'desaquecer');
  }
});

test('semana de corrida: completar, repetir e meta', () => {
  const corr = (tipo, criadoEm, mais = {}) => ({ id: `c${criadoEm}`, tipo, data: HOJE, criadoEm, semanaCorrida: 1, distancia: 2, sentir: 'bem', ...mais });
  assert.equal(R.statusCorrida({ semana: 1, desde: 0 }, [corr('R1', 1)]).completa, false);
  assert.equal(R.statusCorrida({ semana: 1, desde: 0 }, [corr('R1', 1), corr('R2', 2)]).completa, true);
  assert.equal(R.statusCorrida({ semana: 1, desde: 5 }, [corr('R1', 1), corr('R2', 2)]).completa, false, 'repetir zera a semana');
  assert.equal(R.statusCorrida({ semana: 1, desde: 0 }, [corr('R1', 1, { sentir: 'dificil' }), corr('R2', 2)]).pesada, true);
  assert.equal(R.statusCorrida({ semana: 9, desde: 0 }, [corr('R1', 1, { distancia: 5.1 })]).meta, false);
  assert.equal(R.statusCorrida({ semana: 9, desde: 0 }, [corr('R1', 1, { distancia: 5.1, semParar: true })]).progresso, 1);
});

test('trocar dias nunca perde um treino', () => {
  const treinos = (a) => Object.values(a).filter(Boolean).sort().join();
  let a = { ...AGENDA_PADRAO };
  for (let n = 0; n < 500; n++) {
    a = R.trocarDia(a, n % 7, [null, 'A', 'B', 'C', 'R1', 'R2'][(n * 7 + (n >> 2)) % 6]);
    assert.equal(treinos(a), 'A,B,C,R1,R2');
  }
  assert.equal(R.trocarDia(AGENDA_PADRAO, 6, 'A')[1], null);
  assert.equal(R.trocarDia(AGENDA_PADRAO, 1, null)[1], null);
});

test('cardápio usa só o que foi marcado', () => {
  const vazio = { marcados: [], adicionados: [], editadas: {}, escolhas: {} };
  const tudo = (card, d = HOJE) => R.cardapioDoDia(card, d, AGENDA_PADRAO);
  for (let d = 0; d < 7; d++) assert.doesNotMatch(tudo(vazio, R.somarDias(HOJE, d)).refeicoes.flatMap((r) => r.itens).join(), /Banana|Alface|Cenoura|Feijão|Aveia/);
  const so = { ...vazio, marcados: ['banana', 'meu-1'], adicionados: [{ id: 'meu-1', nome: 'Jabuticaba', grupo: 'fruta' }] };
  const itens = Array.from({ length: 7 }, (_, d) => tudo(so, R.somarDias(HOJE, d)).refeicoes.flatMap((r) => r.itens)).flat().join();
  assert.match(itens, /Banana \(1 unidade\)/);
  assert.match(itens, /Jabuticaba/);
  assert.doesNotMatch(itens, /Maçã|Alface/);
  assert.equal(tudo(vazio, '2027-03-02').diaCorrida, true);
  assert.ok(tudo(vazio, '2027-03-02').refeicoes.some((r) => r.reforco));
  assert.equal(tudo(vazio, '2027-03-01').diaCorrida, false);
});

test('versão igual no app e no modo sem internet', () => {
  assert.match(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), new RegExp(`'treinos-${VERSAO}'`));
});
