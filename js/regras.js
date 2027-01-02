// Regras do app: funções puras, sem tela e sem armazenamento (testadas em testes/regras.test.mjs).
import { EXERCICIOS, TREINOS, PLANO_CORRIDA, REFEICOES, LISTA_ALIMENTOS, COMO_FOI, AGUA } from './conteudo.js';

// ---------- Datas e números ----------
export const dataISO = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const lerData = (iso) => { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d); };
export const somarDias = (iso, n) => { const d = lerData(iso); d.setDate(d.getDate() + n); return dataISO(d); };
export const diasEntre = (a, b) => Math.round((lerData(b) - lerData(a)) / 86400000);
export const segundaDe = (iso) => somarDias(iso, -((lerData(iso).getDay() + 6) % 7));
export const dataCurta = (iso) => { const [, m, d] = iso.split('-'); return `${d}/${m}`; };
export const fmt = (n, casas = 1) => Number(n).toLocaleString('pt-BR', { maximumFractionDigits: casas });

/** Lê "32,5" ou "32.5"; devolve null se não for um número válido. */
export function lerNumero(texto) {
  const t = String(texto ?? '').trim().replace(',', '.');
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

const SUFIXO = { kg: ' kg', 'kg cada': ' kg cada', s: ' s', reps: ' reps' };
export const comUnidade = (v, ex) => fmt(v) + SUFIXO[ex.unidade];

// ---------- Musculação ----------
const porData = (a, b) => a.data.localeCompare(b.data) || (a.criadoEm ?? 0) - (b.criadoEm ?? 0);

/** Adaptação = as duas primeiras vezes de cada treino (cada um acontece 1x por semana): carga leve. */
export const vezesFeitas = (sessoes, tipo) => sessoes.filter((x) => x.tipo === tipo).length;

export function historicoDe(sessoes, exId) {
  return sessoes
    .filter((x) => x.exercicios)
    .sort(porData)
    .flatMap((x) => x.exercicios
      .filter((e) => e.id === exId && e.feito && e.valor != null)
      .map((e) => ({ data: x.data, valor: e.valor, como: e.como ?? null, series: e.series })));
}

export function evolucaoDe(historico, hoje) {
  if (!historico.length) return null;
  const inicial = historico[0].valor;
  const atual = historico.at(-1).valor;
  const antigo = historico.filter((h) => diasEntre(h.data, hoje) >= 28).at(-1);
  return { inicial, atual, total: atual - inicial, mes: antigo ? atual - antigo.valor : null };
}

/** Dica de carga. Devolve { tipo, valor, titulo, motivo }; valor é a sugestão para hoje. */
export function dicaDeCarga(exId, sessoes, hoje, { pesoParado = false } = {}) {
  const ex = EXERCICIOS[exId];
  const h = historicoDe(sessoes, exId);
  const u = (v) => comUnidade(v, ex);
  const ehCarga = ex.unidade.startsWith('kg');

  if (!h.length) {
    const titulo = ex.inicio === 0 ? 'Comece só com o peso do corpo' : `Comece com cerca de ${u(ex.inicio)}`;
    return { tipo: 'inicio', valor: ex.inicio, titulo, motivo: ehCarga ? 'É só um ponto de partida leve. Ajuste com o professor da academia.' : 'Pare antes se perder a postura.' };
  }

  const ult = h.at(-1);
  const manter = (motivo, tipo = 'manter') => ({ tipo, valor: ult.valor, titulo: `Mantenha ${u(ult.valor)}`, motivo });
  const reduzir = (fator, motivo) => {
    const alvo = Math.min(ult.valor - ex.passo, Math.floor((ult.valor * fator) / ex.passo) * ex.passo);
    const valor = Math.max(ehCarga ? 0 : ex.passo, alvo);
    if (valor >= ult.valor) return manter(motivo);
    return { tipo: 'reduzir', valor, titulo: `Reduza para ${u(valor)}`, motivo };
  };

  const parada = diasEntre(ult.data, hoje);
  if (parada > 28) return reduzir(0.8, `Faz ${parada} dias desde a última vez. Volte com calma.`);
  if (parada > 14) return reduzir(0.9, `Faz ${parada} dias desde a última vez. Volte um pouco mais leve.`);

  if (h.length < 2) {
    if (ult.como === 'nao' || ult.como === 'dificil') return reduzir(0.9, 'Nas 2 primeiras semanas a carga deve ser leve. Foque na execução.');
    return manter('Semana de adaptação: carga leve e foco na execução.');
  }

  const antes = h.at(-2);
  if (ult.como === 'nao') {
    if (antes.como === 'nao' && antes.valor <= ult.valor) return reduzir(0.9, 'Você não completou nas 2 últimas vezes. Reduza e reconstrua com boa técnica.');
    return manter('Da última vez faltaram repetições. Tente completar todas hoje.');
  }

  // Mesma carga em 4 treinos seguidos, ao longo de pelo menos 3 semanas
  const ultimos4 = h.slice(-4);
  const travada = ultimos4.length === 4 && ultimos4.every((x) => x.valor === ult.valor) && diasEntre(ultimos4[0].data, ult.data) >= 21;
  const extra = !travada ? '' : pesoParado
    ? ' Sua carga e seu peso estão parados: reforce as refeições.'
    : ' Você está nesta marca há 4 treinos: confira descanso, técnica e alimentação.';

  if (ult.como === 'dificil') return manter(`Você completou, mas foi difícil. Repita antes de aumentar.${extra}`);
  if (ult.como == null) return manter(`Marque como foi o exercício para eu saber quando aumentar.${extra}`);
  if (h.length === 2 && (ult.series ?? 3) < 3) return manter('Agora são 3 séries. Aumente primeiro as séries, depois a carga.');

  if (ex.teto && ult.valor >= ex.teto) {
    return manter(`Você chegou ao topo da faixa! Peça ao professor uma variação mais desafiadora.`, 'topo');
  }
  const valor = Math.min(ult.valor + ex.passo, ex.teto ?? Infinity);
  const como = COMO_FOI[ult.como].toLowerCase();
  const placa = ex.maquina ? ' Se a máquina não tiver essa marca, use a próxima placa.' : '';
  return { tipo: 'subir', valor, titulo: `Hoje tente ${u(valor)}`, motivo: `Você completou tudo com ${u(ult.valor)}, e foi "${como}".${placa}${extra}` };
}

// ---------- Peso ----------
export function analisePeso(pesos, hoje, meta) {
  const p = [...pesos].sort(porData);
  const atual = p.at(-1)?.kg ?? null;
  const recentes = p.filter((x) => diasEntre(x.data, hoje) <= 35);
  const dias = recentes.length > 1 ? diasEntre(recentes[0].data, recentes.at(-1).data) : 0;
  if (atual >= meta) return { atual, status: 'meta', ritmo: null, texto: 'Você chegou à sua meta! Agora é manter.' };
  if (dias < 14) return { atual, status: 'poucos', ritmo: null, texto: 'Registre seu peso 1 vez por semana para eu calcular seu ritmo.' };
  const ritmo = (recentes.at(-1).kg - recentes[0].kg) / (dias / 7);
  const r = `${fmt(Math.abs(ritmo), 2)} kg por semana`;
  if (ritmo < -0.05) return { atual, status: 'caindo', ritmo, texto: `Seu peso caiu cerca de ${r}. Reforce as refeições e, se continuar, procure um nutricionista.` };
  if (ritmo < 0.1) return { atual, status: 'parado', ritmo, texto: 'Seu peso está estável. Tente uma porção a mais de arroz, massa ou pão por dia.' };
  const semanas = Math.ceil((meta - atual) / ritmo);
  if (ritmo > 0.5) return { atual, status: 'rapido', ritmo, texto: `Você ganhou cerca de ${r}. Um ritmo entre 0,25 e 0,5 kg favorece a massa magra.` };
  return { atual, status: 'bom', ritmo, texto: `Ótimo ritmo: cerca de ${r}. Assim, a meta chega em umas ${semanas} semanas.` };
}

export const progressoPeso = (atual, inicio, meta) => Math.max(0, Math.min(1, (atual - inicio) / (meta - inicio)));

// ---------- Hidratação ----------
/** Meta de água do dia, em ml: peso x 35 ml + reforço de treino, ou a meta que ela escolheu. */
export function metaAgua(estado, data) {
  const kg = estado.pesos.at(-1).kg;
  const base = estado.agua.meta ?? Math.round((kg * AGUA.porKg) / 100) * 100;
  const treinos = [estado.agenda[lerData(data).getDay()], ...estado.sessoes.filter((x) => x.data === data).map((x) => x.tipo)].filter(Boolean);
  const extra = Math.max(0, ...treinos.map((t) => (TREINOS[t].tipo === 'corrida' ? AGUA.extraCorrida : AGUA.extraForca)));
  return { base, extra, total: base + extra };
}

/** O que ela bebeu em um dia. Dias com registro guardam a meta que valia naquele dia. */
export function aguaDoDia(estado, data) {
  const r = estado.agua.registros[data];
  const goles = r?.goles ?? [];
  const total = goles.reduce((a, b) => a + b, 0);
  const meta = data === dataISO() || !r ? metaAgua(estado, data).total : r.meta;
  return { data, goles, total, meta, fracao: Math.min(1, total / meta), bateu: total >= meta };
}

export const litros = (ml) => `${fmt(ml / 1000, 2)} L`;

// ---------- Corrida ----------
/** Etapas do treino de corrida: [{ nome, seg, tipo }]. */
export function etapasCorrida(semana, tipo) {
  const plano = PLANO_CORRIDA[semana - 1][tipo];
  const etapas = [{ nome: 'Aquecimento: caminhada', seg: 300, tipo: 'aquecer' }];
  if (plano === 'final') etapas.push({ nome: 'Seus 5 km!', seg: 2700, tipo: 'trote' });
  else {
    const [vezes, trote, caminhada] = plano;
    for (let n = 1; n <= vezes; n++) {
      etapas.push({ nome: vezes > 1 ? `Trote ${n} de ${vezes}` : 'Trote contínuo', seg: trote * 60, tipo: 'trote' });
      if (n < vezes) etapas.push({ nome: 'Caminhada', seg: caminhada * 60, tipo: 'caminhada' });
    }
  }
  etapas.push({ nome: 'Desaquecimento: caminhada', seg: 300, tipo: 'desaquecer' });
  return etapas;
}

const minutos = (m) => (m % 1 ? `${Math.floor(m)} min 30 s` : `${m} min`);
export function resumoCorrida(semana, tipo) {
  const p = PLANO_CORRIDA[semana - 1][tipo];
  if (p === 'final') return 'Seus primeiros 5 km, no seu ritmo';
  const [vezes, trote, cam] = p;
  return vezes === 1 ? `${minutos(trote)} de trote leve, sem parar` : `${vezes}x ${minutos(trote)} de trote, com ${minutos(cam)} de caminhada entre eles`;
}

/** Versão curta, para a lista das 10 semanas. */
export function resumoCurto(semana, tipo) {
  const p = PLANO_CORRIDA[semana - 1][tipo];
  if (p === 'final') return 'Seus primeiros 5 km!';
  const [vezes, trote, cam] = p;
  return vezes === 1 ? `${minutos(trote)} de trote sem parar` : `${vezes}x (${minutos(trote)} trote + ${minutos(cam)} caminhada)`;
}

export function statusCorrida(corrida, sessoes) {
  const daSemana = sessoes.filter((x) => TREINOS[x.tipo]?.tipo === 'corrida' && x.semanaCorrida === corrida.semana && x.criadoEm >= corrida.desde);
  const feitas = { R1: daSemana.some((x) => x.tipo === 'R1'), R2: daSemana.some((x) => x.tipo === 'R2') };
  const completa = feitas.R1 && feitas.R2;
  const pesada = daSemana.some((x) => x.sentir === 'dificil') || daSemana.filter((x) => x.sentir === 'cansada').length > 1;
  const corridas = sessoes.filter((x) => TREINOS[x.tipo]?.tipo === 'corrida');
  const maior = Math.max(0, ...corridas.map((x) => x.distancia ?? 0));
  const meta = corridas.some((x) => x.distancia >= 5 && x.semParar);
  const progresso = meta ? 1 : Math.min(0.95, ((corrida.semana - 1) * 2 + feitas.R1 + feitas.R2) / (PLANO_CORRIDA.length * 2));
  return { semana: corrida.semana, feitas, completa, pesada, maior, meta, progresso };
}

// ---------- Agenda ----------
/** Coloca um treino em um dia, trocando com o dia onde ele estava. */
export function trocarDia(agenda, dia, treino) {
  const nova = { ...agenda };
  if (nova[dia] === treino) return nova;
  const outro = treino == null ? null : Object.keys(nova).find((d) => nova[d] === treino);
  if (treino == null) {
    // Descanso: move o treino para um dia livre, para não perder nenhum
    const livre = [1, 2, 3, 4, 5, 6, 0].find((d) => nova[d] == null);
    if (livre != null) nova[livre] = nova[dia];
  } else if (outro != null) nova[outro] = nova[dia];
  nova[dia] = treino;
  return nova;
}

/** Os 7 dias da semana de `hoje`, de segunda a domingo. */
export function semanaAtual(agenda, sessoes, hoje) {
  const seg = segundaDe(hoje);
  const dom = somarDias(seg, 6);
  const feitos = new Set(sessoes.filter((x) => x.data >= seg && x.data <= dom).map((x) => x.tipo));
  return Array.from({ length: 7 }, (_, n) => {
    const data = somarDias(seg, n);
    const treino = agenda[lerData(data).getDay()] ?? null;
    return { data, treino, feito: treino != null && feitos.has(treino), hoje: data === hoje, passou: data < hoje };
  });
}

// ---------- Cardápio ----------
/** Alimentos da lista (padrão + adicionados) que ela marcou, por grupo. */
export function marcadosPorGrupo(cardapio) {
  const saida = {};
  for (const [grupo, itens] of Object.entries(LISTA_ALIMENTOS)) {
    const meus = cardapio.adicionados.filter((a) => a.grupo === grupo).map((a) => [a.id, a.nome, '']);
    saida[grupo] = [...itens, ...meus].filter(([id]) => cardapio.marcados.includes(id));
  }
  return saida;
}

export const itensDaOpcao = (cardapio, refeicao, n) => cardapio.editadas[`${refeicao.id}-${n}`] ?? refeicao.opcoes[n];

/** Monta as refeições de um dia, só com o que ela marcou. */
export function cardapioDoDia(cardapio, data, agenda) {
  const treino = agenda[lerData(data).getDay()];
  const diaCorrida = treino != null && TREINOS[treino].tipo === 'corrida';
  const giro = Math.round(Date.UTC(...data.split('-').map((x, n) => (n === 1 ? x - 1 : Number(x)))) / 86400000);
  const marcados = marcadosPorGrupo(cardapio);
  const refeicoes = REFEICOES.map((r, indice) => {
    const opcao = cardapio.escolhas[data]?.[r.id] ?? (giro + indice) % r.opcoes.length;
    const itens = itensDaOpcao(cardapio, r, opcao).flatMap((item) => {
      if (!item.slot) return [item.t];
      const lista = marcados[item.slot].filter(([id]) => !item.so || item.so.includes(id));
      if (!lista.length) return [];
      const [, nome, porcao] = lista[(giro + indice) % lista.length];
      return [porcao ? `${nome} (${porcao})` : nome];
    });
    return { id: r.id, nome: r.nome, opcao, total: r.opcoes.length, itens, reforco: diaCorrida ? r.corrida ?? null : null };
  });
  return { diaCorrida, refeicoes };
}
