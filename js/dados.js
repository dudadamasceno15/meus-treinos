// Dados pessoais: ficam só neste navegador (localStorage), com backup em arquivo.
import { AGENDA_PADRAO, TREINOS, EXERCICIOS, COMO_FOI, SENTIR, GRUPOS_LISTA, PLANO_CORRIDA, REFEICOES } from './conteudo.js';
import { dataISO } from './regras.js';

const CHAVE = 'meus-treinos-v1';
export const PERFIL = { pesoInicial: 46, meta: 52 };

const novo = () => ({
  versao: 1,
  pesos: [{ data: dataISO(), kg: PERFIL.pesoInicial }],
  agenda: { ...AGENDA_PADRAO },
  sessoes: [],
  corrida: { semana: 1, desde: 0 },
  rascunhos: {},
  cardapio: { marcados: [], adicionados: [], editadas: {}, escolhas: {} },
  agua: { registros: {}, meta: null },
  cronometro: null,
  ultimoBackup: null,
  primeiroUso: dataISO(),
  dispensouInstalar: false,
});

// ---------- Validação (vale para o que está salvo e para backups importados) ----------
const ehData = (x) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x));
const num = (x, max) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= max ? x : null);
const texto = (x, max = 2000) => (typeof x === 'string' ? x.slice(0, max) : '');
const lista = (x) => (Array.isArray(x) ? x : []);
const objeto = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});

function limparSessao(x, n) {
  if (!objeto(x).tipo || !Object.hasOwn(TREINOS, x.tipo) || !ehData(x.data)) return null;
  const base = { id: texto(x.id, 60) || `s${n}`, tipo: x.tipo, data: x.data, criadoEm: num(x.criadoEm, 1e14) ?? 0, obs: texto(x.obs) };
  if (TREINOS[x.tipo].tipo === 'corrida') {
    return { ...base, semanaCorrida: num(x.semanaCorrida, PLANO_CORRIDA.length), distancia: num(x.distancia, 100), tempo: num(x.tempo, 86400), sentir: Object.hasOwn(SENTIR, x.sentir) ? x.sentir : null, semParar: x.semParar === true };
  }
  return { ...base, exercicios: lista(x.exercicios).filter((e) => Object.hasOwn(EXERCICIOS, objeto(e).id)).map((e) => ({ id: e.id, feito: e.feito === true, valor: num(e.valor, 1000), como: Object.hasOwn(COMO_FOI, e.como) ? e.como : null, series: num(e.series, 10) })) };
}

function limparAgenda(a) {
  const dias = Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((d) => [d, objeto(a)[d] ?? null]));
  const treinos = Object.values(dias).filter(Boolean).sort().join();
  return treinos === Object.keys(TREINOS).sort().join() ? dias : { ...AGENDA_PADRAO };
}

function limparCardapio(c) {
  c = objeto(c);
  const editadas = {};
  for (const r of REFEICOES) r.opcoes.forEach((_, n) => {
    const itens = objeto(c.editadas)[`${r.id}-${n}`];
    if (!Array.isArray(itens)) return;
    editadas[`${r.id}-${n}`] = itens.map(objeto).filter((i) => typeof i.t === 'string' || Object.hasOwn(GRUPOS_LISTA, i.slot)).map((i) => (i.slot
      ? { slot: i.slot, ...(Array.isArray(i.so) ? { so: i.so.map((x) => texto(x, 40)) } : {}) }
      : { t: texto(i.t, 120), ...(typeof i.g === 'string' ? { g: texto(i.g, 20) } : {}) }));
  });
  const escolhas = {};
  for (const [data, porRefeicao] of Object.entries(objeto(c.escolhas))) {
    if (!ehData(data)) continue;
    escolhas[data] = {};
    for (const r of REFEICOES) if (r.opcoes[objeto(porRefeicao)[r.id]]) escolhas[data][r.id] = Number(porRefeicao[r.id]);
  }
  return {
    marcados: lista(c.marcados).map((x) => texto(x, 60)).filter(Boolean),
    adicionados: lista(c.adicionados).map(objeto).filter((a) => Object.hasOwn(GRUPOS_LISTA, a.grupo) && a.nome && a.id).map((a) => ({ id: texto(a.id, 60), nome: texto(a.nome, 40), grupo: a.grupo })),
    editadas, escolhas,
  };
}

function limparAgua(a) {
  const registros = {};
  for (const [data, r] of Object.entries(objeto(objeto(a).registros))) {
    const goles = lista(objeto(r).goles).filter((g) => num(g, 2000));
    if (ehData(data) && goles.length) registros[data] = { goles, meta: num(r.meta, 6000) || 1600 };
  }
  const meta = num(objeto(a).meta, 4000);
  return { registros, meta: meta >= 1000 ? meta : null };
}

/** Devolve um estado sempre válido, ou null se não for um arquivo deste app. */
export function normalizar(bruto) {
  if (!Array.isArray(bruto?.pesos) || !Array.isArray(bruto?.sessoes)) return null;
  const base = novo();
  const pesos = bruto.pesos.filter((p) => ehData(objeto(p).data) && num(p.kg, 300)).map((p) => ({ data: p.data, kg: p.kg }));
  return {
    ...base,
    pesos: pesos.length ? pesos.sort((a, b) => a.data.localeCompare(b.data)) : base.pesos,
    agenda: limparAgenda(bruto.agenda),
    sessoes: bruto.sessoes.map(limparSessao).filter(Boolean),
    corrida: { semana: Math.max(1, Math.min(PLANO_CORRIDA.length, Math.round(num(objeto(bruto.corrida).semana, 99) ?? 1))), desde: num(objeto(bruto.corrida).desde, 1e14) ?? 0 },
    rascunhos: Object.fromEntries(Object.entries(objeto(bruto.rascunhos)).filter(([t, r]) => Object.hasOwn(TREINOS, t) && ehData(objeto(r).data))),
    cardapio: limparCardapio(bruto.cardapio),
    agua: limparAgua(bruto.agua),
    cronometro: bruto.cronometro && typeof bruto.cronometro === 'object' ? bruto.cronometro : null,
    ultimoBackup: ehData(bruto.ultimoBackup) ? bruto.ultimoBackup : null,
    primeiroUso: ehData(bruto.primeiroUso) ? bruto.primeiroUso : base.primeiroUso,
    dispensouInstalar: bruto.dispensouInstalar === true,
  };
}

// ---------- Estado ----------
let aoFalhar = () => {};
export const quandoFalhar = (fn) => { aoFalhar = fn; };

function carregar() {
  try {
    const salvo = localStorage.getItem(CHAVE);
    if (!salvo) return novo();
    const ok = normalizar(JSON.parse(salvo));
    if (ok) return ok;
    localStorage.setItem(`${CHAVE}-com-erro`, salvo); // guarda uma cópia antes de recomeçar
  } catch (erro) {
    console.error('Não consegui ler os dados salvos', erro);
    try { localStorage.setItem(`${CHAVE}-com-erro`, localStorage.getItem(CHAVE) ?? ''); } catch { /* sem armazenamento */ }
  }
  return novo();
}

export const estado = carregar();

export function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); return true; } catch (erro) { console.error(erro); aoFalhar(); return false; }
}

export function substituir(dados) {
  for (const k of Object.keys(estado)) delete estado[k];
  Object.assign(estado, dados);
  return salvar();
}

export const textoBackup = () => JSON.stringify({ app: 'meus-treinos', exportadoEm: new Date().toISOString(), ...estado, cronometro: null }, null, 2);
