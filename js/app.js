// Navegação e ações do app.
import { EXERCICIOS, TREINOS, AGENDA_PADRAO, REFEICOES, SERIES } from './conteudo.js';
import * as R from './regras.js';
import { estado, salvar, substituir, normalizar, textoBackup, quandoFalhar, PERFIL } from './dados.js';
import * as T from './telas.js';
import * as C from './cronometro.js';
import { desenhar } from './grafico.js';
import { icones as I } from './icones.js';

const $ = (s, raiz = document) => raiz.querySelector(s);
const tela = $('#tela');
const janela = $('#janela');
const flutuante = $('#cronometro');

let diaCardapio = R.dataISO();
let exGrafico = null;
let editando = null; // { ref, op, itens } da refeição aberta
let descansoFimEm = null;

const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const rota = () => { const [nome, arg] = location.hash.slice(1).split('/'); return { nome: nome || 'inicio', arg }; };

// ---------- Desenhar ----------
function mostrar({ topo = false } = {}) {
  const { nome, arg } = rota();
  const treino = nome === 'treino' && Object.hasOwn(TREINOS, arg ?? '') ? arg : null;
  if (treino) tela.innerHTML = TREINOS[treino].tipo === 'corrida' ? T.telaCorridaTreino(treino) : T.telaForca(treino);
  else if (nome === 'treinos' || nome === 'treino') tela.innerHTML = T.telaTreinos();
  else if (nome === 'corrida') tela.innerHTML = T.telaPlanoCorrida();
  else if (nome === 'agua') tela.innerHTML = T.telaAgua();
  else if (nome === 'cardapio') tela.innerHTML = T.telaCardapio(diaCardapio);
  else if (nome === 'evolucao') {
    const comHist = T.exerciciosComHistorico();
    if (!comHist.includes(exGrafico)) exGrafico = comHist[0] ?? null;
    tela.innerHTML = T.telaEvolucao(exGrafico);
    graficos();
  } else tela.innerHTML = T.telaInicio({ mostrarInstalar: !instalado() && !estado.dispensouInstalar });

  const aba = { treino: 'treinos', corrida: 'treinos', treinos: 'treinos', cardapio: 'cardapio', evolucao: 'evolucao' }[nome] ?? 'inicio';
  for (const a of document.querySelectorAll('.abas a')) { if (a.hash === `#${aba}`) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
  if (topo) scrollTo(0, 0);
  atualizarCronometro();
}

function graficos() {
  desenhar($('#g-peso'), { pontos: estado.pesos.map((p) => ({ data: p.data, valor: p.kg })), unidade: 'kg', titulo: 'Peso', meta: PERFIL.meta });
  if (exGrafico) {
    const ex = EXERCICIOS[exGrafico];
    desenhar($('#g-carga'), { pontos: R.historicoDe(estado.sessoes, exGrafico), unidade: ex.unidade, titulo: ex.nome, formatar: (v) => R.comUnidade(v, ex) });
  }
  const corridas = estado.sessoes.filter((x) => TREINOS[x.tipo].tipo === 'corrida').sort((a, b) => a.data.localeCompare(b.data));
  const serie = (campo, fator = 1) => corridas.filter((x) => x[campo] != null).map((x) => ({ data: x.data, valor: x[campo] / fator }));
  for (const [id, pontos, unidade, titulo] of [['#g-dist', serie('distancia'), 'km', 'Distância'], ['#g-tempo', serie('tempo', 60), 'min', 'Tempo']]) {
    const alvo = $(id);
    if (!alvo) continue;
    if (pontos.length) desenhar(alvo, { pontos, unidade, titulo });
    else alvo.innerHTML = '<p class="vazio">Ainda sem registros.</p>';
  }
}

// ---------- Janela e avisos ----------
function abrir(html) { janela.innerHTML = html; if (!janela.open) janela.showModal(); janela.scrollTop = 0; }
function fechar() { janela.close(); }
// Vale para o botão Pronto, o toque fora e a tecla Esc
janela.addEventListener('close', () => { if (rota().nome === 'cardapio') mostrar(); });
function avisar(texto) {
  const a = $('#aviso');
  a.textContent = texto;
  a.classList.add('ver');
  clearTimeout(avisar.t);
  avisar.t = setTimeout(() => a.classList.remove('ver'), 3200);
}
function confirmar(titulo, texto, sim, nao = 'Cancelar') {
  return new Promise((ok) => {
    abrir(`<h2>${titulo}</h2><p>${texto}</p><div class="botoes"><button class="botao claro" data-acao="fechar">${nao}</button><button class="botao" value="sim" data-acao="confirmar">${sim}</button></div>`);
    janela.returnValue = '';
    janela.addEventListener('close', () => ok(janela.returnValue === 'sim'), { once: true });
  });
}
function erroEm(caixa, texto) { const e = $('.erro', caixa); e.textContent = texto; e.hidden = false; }

// ---------- Cronômetro ----------
function atualizarCronometro() {
  const l = C.tique();
  const painel = $('#cronometro-corrida');
  const { arg } = rota();
  const daCorrida = l?.tipo && l.tipo !== 'descanso';
  const noPainel = daCorrida && painel && arg === l.tipo;

  if (painel) {
    const chave = !noPainel ? 'parado' : l.fim ? 'fim' : `${l.n}-${l.pausado}`;
    if (painel.dataset.chave !== chave) {
      painel.dataset.chave = chave;
      painel.innerHTML = !noPainel ? `<button class="botao grande" data-acao="iniciar-corrida">${I.play}Iniciar cronômetro</button>`
        : l.fim ? '<div class="crono"><b>Treino completo!</b><span>Anote abaixo a distância e o tempo.</span></div><button class="botao claro" data-acao="parar-corrida">Fechar cronômetro</button>'
        : `<div class="crono ${l.etapa.tipo}"><b aria-live="polite">${T.esc(l.etapa.nome)}</b><strong class="resta"></strong><span>${l.proxima ? `Depois: ${T.esc(l.proxima.nome)}` : 'Última etapa'}</span></div>
          <div class="botoes tres"><button class="botao claro" data-acao="pausar">${l.pausado ? 'Seguir' : 'Pausar'}</button><button class="botao claro" data-acao="pular">Pular</button><button class="botao claro" data-acao="parar-corrida">Parar</button></div>`;
    }
    const resta = $('.resta', painel);
    if (resta && noPainel && !l.fim) resta.textContent = C.relogio(l.resta);
  }

  if (l?.tipo === 'descanso' && l.fim) {
    descansoFimEm ??= Date.now();
    if (Date.now() - descansoFimEm > 4000) { C.parar(); descansoFimEm = null; }
  } else descansoFimEm = null;

  const mostrarBarra = estado.cronometro && l && !noPainel;
  flutuante.hidden = !mostrarBarra;
  if (!mostrarBarra) return;
  const chave = `${l.tipo}-${l.n}-${l.fim}`;
  if (flutuante.dataset.chave !== chave) {
    flutuante.dataset.chave = chave;
    flutuante.innerHTML = l.tipo === 'descanso'
      ? (l.fim ? '<b>Descanso terminou. Bora!</b><button data-acao="parar-corrida" aria-label="Fechar">×</button>' : '<span>Descanso</span><b class="resta"></b><button data-acao="mais15">+15 s</button><button data-acao="parar-corrida" aria-label="Parar descanso">×</button>')
      : `<span>${l.fim ? 'Corrida completa' : T.esc(l.etapa.nome)}</span><b class="resta"></b><a href="#treino/${l.tipo}">Abrir</a>`;
  }
  const r = $('.resta', flutuante);
  if (r) r.textContent = l.fim ? '' : C.relogio(l.resta);
}
setInterval(atualizarCronometro, 250);
document.addEventListener('visibilitychange', () => { if (estado.cronometro && !estado.cronometro.pausa) C.manterTelaLigada(true); });

// ---------- Treino ----------
const tipoAberto = () => rota().arg;
function mudarRascunho(fn) {
  const tipo = tipoAberto();
  const r = T.rascunhoDe(tipo);
  fn(r);
  estado.rascunhos[tipo] = r;
  salvar();
  return r;
}
function redesenharExercicio(cartao) {
  const id = cartao.dataset.ex;
  const aberto = $('details', cartao).open;
  const novo = document.createElement('div');
  novo.innerHTML = T.cartaoExercicio(tipoAberto(), id, $('.num', cartao).textContent);
  $('details', novo).open = aberto;
  cartao.replaceWith(novo.firstElementChild);
  $('.contagem').textContent = T.contagem(tipoAberto());
}

async function concluir() {
  const tipo = tipoAberto();
  const t = TREINOS[tipo];
  const r = T.rascunhoDe(tipo);
  const hoje = R.dataISO();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.data) || r.data > hoje) r.data = hoje;
  const sessao = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, tipo, data: r.data, criadoEm: Date.now(), obs: r.obs.trim() };
  let resumo;

  if (t.tipo === 'forca') {
    const itens = Object.entries(r.itens);
    const feitos = itens.filter(([, x]) => x.feito);
    if (!feitos.length) return avisar('Marque pelo menos um exercício como feito.');
    const errado = feitos.find(([, x]) => x.valor.trim() && R.lerNumero(x.valor) == null);
    if (errado) { const c = $(`[data-ex="${errado[0]}"]`); $('.erro', c).hidden = false; c.scrollIntoView({ block: 'center' }); return avisar(`Confira o número em ${EXERCICIOS[errado[0]].nome}.`); }
    const semCarga = feitos.filter(([, x]) => !x.valor.trim()).length;
    const falta = itens.length - feitos.length;
    if (falta || semCarga) {
      const partes = [falta && `${falta} ${falta > 1 ? 'exercícios não foram marcados' : 'exercício não foi marcado'} como ${falta > 1 ? 'feitos' : 'feito'}`, semCarga && `${semCarga} ${semCarga > 1 ? 'ficaram' : 'ficou'} sem carga anotada`].filter(Boolean);
      if (!await confirmar('Concluir assim mesmo?', `${partes.join(' e ')}.`, 'Concluir', 'Voltar')) return;
    }
    sessao.exercicios = itens.map(([id, x]) => ({ id, feito: x.feito, valor: x.feito ? R.lerNumero(x.valor) : null, como: x.feito ? x.como : null, series: SERIES }));
    const subiu = sessao.exercicios.filter((e) => { const u = R.historicoDe(estado.sessoes, e.id).at(-1); return e.valor != null && u && e.valor > u.valor; }).map((e) => EXERCICIOS[e.id].nome);
    resumo = `${feitos.length} de ${itens.length} exercícios feitos.${subiu.length ? ` Você evoluiu em: ${subiu.join(', ')}.` : ''}`;
  } else {
    const campos = $('[data-campo="distancia"]').closest('.cartao');
    const dist = R.lerNumero(r.distancia);
    const min = r.min.trim() === '' ? 0 : R.lerNumero(r.min);
    const seg = r.seg.trim() === '' ? 0 : R.lerNumero(r.seg);
    const falhou = (texto) => { erroEm(campos, texto); campos.scrollIntoView({ block: 'center' }); };
    if (r.distancia.trim() && (dist == null || dist > 100)) return falhou('Escreva a distância em km, como 2,4.');
    if (min == null || seg == null || seg >= 60 || min % 1 || seg % 1) return falhou('Escreva o tempo em minutos e segundos, como 32 e 10.');
    if (!dist && !min && !seg) return falhou('Anote pelo menos a distância ou o tempo.');
    Object.assign(sessao, { semanaCorrida: estado.corrida.semana, distancia: dist || null, tempo: min * 60 + seg || null, sentir: r.sentir, semParar: r.semParar && dist >= 5 });
    const antes = R.statusCorrida(estado.corrida, estado.sessoes);
    resumo = `${dist ? `${R.fmt(dist, 2)} km registrados.` : 'Corrida registrada.'}${dist > antes.maior && antes.maior ? ' É a sua maior distância até agora!' : ''}`;
    if (sessao.semParar && !antes.meta) resumo = 'Você correu seus primeiros 5 km! Que conquista linda!';
  }

  estado.sessoes.push(sessao);
  delete estado.rascunhos[tipo];
  if (estado.cronometro) C.parar();
  if (!salvar()) return;
  celebrar(t.nome, resumo, t.tipo === 'corrida');
}

function soltarCoracoes() {
  const festa = $('#festa');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const cores = ['#EC4899', '#F472B6', '#FBCFE8', '#DB2777'];
    festa.innerHTML = Array.from({ length: 34 }, (_, n) => `<i style="left:${Math.random() * 100}%;color:${cores[n % 4]};width:${16 + Math.random() * 24}px;animation-duration:${2.4 + Math.random() * 2}s;animation-delay:${Math.random() * 0.9}s">${n % 6 === 0 ? I.brilho : I.coracao}</i>`).join('');
    clearTimeout(soltarCoracoes.t);
    soltarCoracoes.t = setTimeout(() => { festa.innerHTML = ''; festa.hidePopover?.(); }, 6000);
  }
  // O popover fica por cima da janela; sem suporte, os corações aparecem atrás dela.
  if (!festa.matches(':popover-open')) festa.showPopover?.();
}

function celebrar(nome, resumo, corrida) {
  const status = R.statusCorrida(estado.corrida, estado.sessoes);
  abrir(`<div class="festa-caixa"><span class="laco">${I.laco}</span><h2>Treino concluído!</h2><p><b>${nome}</b></p><p>${resumo}</p>
    ${corrida && status.completa ? '<a class="botao claro" href="#corrida">Escolher a próxima semana</a>' : ''}
    <a class="botao grande" href="#inicio">Voltar ao início</a></div>`);
  soltarCoracoes();
  janela.addEventListener('close', () => { $('#festa').hidePopover?.(); if (rota().nome === 'treino') location.hash = '#inicio'; }, { once: true });
}

// ---------- Hidratação ----------
function beber(ml) {
  const hoje = R.dataISO();
  const antes = R.aguaDoDia(estado, hoje);
  estado.agua.registros[hoje] = { goles: [...antes.goles, ml], meta: antes.meta };
  if (!salvar()) return;
  mostrar();
  if (!antes.bateu && R.aguaDoDia(estado, hoje).bateu) { avisar('Meta de água batida!'); soltarCoracoes(); }
}

// ---------- Backup ----------
async function exportar() {
  const nome = `backup-treinos-${R.dataISO()}.json`;
  const arquivo = new File([textoBackup()], nome, { type: 'application/json' });
  try {
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [arquivo] })) await navigator.share({ files: [arquivo] });
    else baixar(arquivo);
  } catch (erro) {
    if (erro.name === 'AbortError') return;
    baixar(arquivo);
  }
  estado.ultimoBackup = R.dataISO();
  salvar();
  mostrar();
  avisar('Backup exportado.');
}
function baixar(arquivo) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(arquivo);
  a.download = arquivo.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
async function importar(campo) {
  const arquivo = campo.files[0];
  campo.value = '';
  if (!arquivo) return;
  let dados = null;
  try { dados = normalizar(JSON.parse(await arquivo.text())); } catch { /* tratado abaixo */ }
  if (!dados) return avisar('Este arquivo não é um backup deste app.');
  const n = dados.sessoes.length;
  if (!await confirmar('Importar backup?', `O arquivo tem ${n} ${n === 1 ? 'treino' : 'treinos'} e ${dados.pesos.length} ${dados.pesos.length === 1 ? 'registro' : 'registros'} de peso. Ele substitui tudo o que está no app agora.`, 'Importar')) return;
  if (substituir({ ...dados, cronometro: null })) avisar('Backup importado.');
  mostrar({ topo: true });
}

// ---------- Atualização ----------
async function atualizarApp() {
  avisar('Procurando atualização...');
  try {
    const r = await navigator.serviceWorker.getRegistration();
    if (!r) return location.reload();
    await r.update();
    const novo = r.installing ?? r.waiting;
    if (!novo) return avisar('Você já está na versão mais nova.');
    novo.addEventListener('statechange', () => {
      if (novo.state === 'activated') location.reload();
      if (novo.state === 'redundant') avisar('A atualização falhou. Tente de novo com internet.');
    });
  } catch { avisar('Não consegui procurar. Confira sua internet.'); }
}

// ---------- Ações de toque ----------
const cartaoDe = (el) => el.closest('[data-ex]');
function mexerValor(el, sentido) {
  const cartao = cartaoDe(el);
  const ex = EXERCICIOS[cartao.dataset.ex];
  const campo = $('[data-campo="valor"]', cartao);
  const atual = R.lerNumero(campo.value) ?? 0;
  campo.value = R.fmt(Math.max(0, atual + sentido * ex.passo)).replace('.', '');
  campo.dispatchEvent(new Event('input', { bubbles: true }));
}
const marcarGrupo = (el) => { for (const b of el.parentElement.querySelectorAll('button')) b.setAttribute('aria-pressed', b === el); };
const redesenharLista = () => { const y = janela.scrollTop; janela.innerHTML = T.conteudoLista(); janela.scrollTop = y; };
const redesenharRefeicao = () => { janela.innerHTML = T.conteudoRefeicao(editando.ref, editando.op, editando.itens); };

const acoes = {
  fechar,
  confirmar: () => janela.close('sim'),
  'dispensar-instalar': () => { estado.dispensouInstalar = true; salvar(); mostrar(); },
  exportar,
  atualizar: atualizarApp,
  // Peso
  'abrir-peso': () => abrir(T.conteudoPeso()),
  'salvar-peso': () => {
    const kg = R.lerNumero($('#novo-peso').value);
    const data = $('#data-peso').value;
    if (kg == null || kg < 25 || kg > 250) return erroEm(janela, 'Escreva o peso em kg, como 46,8.');
    if (!data || data > R.dataISO()) return erroEm(janela, 'Escolha uma data até hoje.');
    estado.pesos = [...estado.pesos.filter((p) => p.data !== data), { data, kg }].sort((a, b) => a.data.localeCompare(b.data));
    if (salvar()) avisar('Peso salvo.');
    fechar();
    mostrar();
  },
  'apagar-peso': async (el) => {
    const n = Number(el.dataset.n);
    if (await confirmar('Apagar este peso?', `${R.fmt(estado.pesos[n].kg)} kg em ${R.dataCurta(estado.pesos[n].data)}.`, 'Apagar')) { estado.pesos.splice(n, 1); salvar(); mostrar(); }
  },
  // Hidratação
  beber: (el) => beber(Number(el.dataset.ml)),
  'beber-outro': () => {
    const ml = R.lerNumero($('#outro-ml').value);
    if (!ml || ml % 1 || ml > 1000) return erroEm(tela, 'Escreva de 1 a 1000 ml.');
    beber(ml);
  },
  'desfazer-agua': () => {
    const hoje = R.dataISO();
    const r = estado.agua.registros[hoje];
    if (!r) return mostrar();
    r.goles.pop();
    if (!r.goles.length) delete estado.agua.registros[hoje];
    salvar();
    mostrar();
  },
  'abrir-meta-agua': () => abrir(T.conteudoMetaAgua()),
  'meta-agua-auto': () => { estado.agua.meta = null; salvar(); fechar(); mostrar(); },
  'salvar-meta-agua': () => {
    const ml = R.lerNumero($('#meta-agua').value);
    if (ml == null || ml % 1 || ml < 1000 || ml > 4000) return erroEm(janela, 'Escreva de 1000 a 4000 ml.');
    estado.agua.meta = ml;
    if (salvar()) avisar('Meta salva.');
    fechar();
    mostrar();
  },
  // Agenda
  'abrir-agenda': () => abrir(T.conteudoAgenda()),
  'agenda-padrao': () => { estado.agenda = { ...AGENDA_PADRAO }; salvar(); janela.innerHTML = T.conteudoAgenda(); mostrar(); },
  // Exercícios
  mais: (el) => mexerValor(el, 1),
  menos: (el) => mexerValor(el, -1),
  usar: (el) => {
    const campo = $('[data-campo="valor"]', cartaoDe(el));
    campo.value = el.dataset.valor;
    campo.dispatchEvent(new Event('input', { bubbles: true }));
    el.remove();
  },
  descanso: (el) => {
    if (estado.cronometro && estado.cronometro.tipo !== 'descanso') return avisar('O cronômetro da corrida está ligado.');
    C.iniciar('descanso', [{ nome: 'Descanso', seg: Number(el.dataset.seg), tipo: 'caminhada' }]);
    atualizarCronometro();
  },
  mais15: () => { C.somar(15); atualizarCronometro(); },
  como: (el) => { mudarRascunho((r) => { r.itens[cartaoDe(el).dataset.ex].como = el.dataset.como; }); marcarGrupo(el); },
  recomecar: () => { delete estado.rascunhos[tipoAberto()]; salvar(); mostrar(); },
  concluir,
  // Corrida
  'iniciar-corrida': () => { C.iniciar(tipoAberto(), R.etapasCorrida(estado.corrida.semana, tipoAberto())); atualizarCronometro(); },
  'parar-corrida': async () => {
    const l = C.leitura();
    const corrida = l && l.tipo !== 'descanso';
    if (corrida && !l.fim && !await confirmar('Parar o cronômetro?', 'O tempo até aqui vai para o campo Tempo total.', 'Parar', 'Continuar')) return;
    const fim = C.leitura();
    C.parar();
    if (corrida && fim) {
      const total = Math.round(fim.fim ? fim.total : fim.decorrido);
      mudarRascunho((r) => { if (!r.min && !r.seg) { r.min = String(Math.floor(total / 60)); r.seg = String(total % 60); } });
      mostrar();
    } else atualizarCronometro();
  },
  pausar: () => { C.pausarOuSeguir(); atualizarCronometro(); },
  pular: () => { C.pular(); atualizarCronometro(); },
  sentir: (el) => { mudarRascunho((r) => { r.sentir = el.dataset.como; }); marcarGrupo(el); },
  semana: async (el) => {
    const alvo = Number(el.dataset.semana);
    const c = R.statusCorrida(estado.corrida, estado.sessoes);
    const repetir = alvo === c.semana;
    if (repetir && !c.feitas.R1 && !c.feitas.R2) return avisar('Você já está nesta semana.');
    if (!c.completa && !await confirmar(repetir ? 'Recomeçar esta semana?' : `Ir para a semana ${alvo}?`, 'Suas corridas registradas continuam no histórico.', 'Sim')) return;
    estado.corrida = { semana: alvo, desde: Date.now() };
    salvar();
    mostrar({ topo: true });
    avisar(repetir ? `Repetindo a semana ${alvo}.` : `Agora você está na semana ${alvo}.`);
  },
  // Cardápio
  dia: (el) => { diaCardapio = el.dataset.dia; mostrar(); },
  opcao: (el) => {
    (estado.cardapio.escolhas[diaCardapio] ??= {})[el.dataset.ref] = Number(el.dataset.op);
    const limite = R.somarDias(R.dataISO(), -14);
    for (const d of Object.keys(estado.cardapio.escolhas)) if (d < limite) delete estado.cardapio.escolhas[d];
    salvar();
    mostrar();
  },
  'abrir-lista': () => abrir(T.conteudoLista()),
  marcar: (el) => {
    const c = estado.cardapio;
    const { id } = el.dataset;
    c.marcados = c.marcados.includes(id) ? c.marcados.filter((x) => x !== id) : [...c.marcados, id];
    salvar();
    el.setAttribute('aria-pressed', c.marcados.includes(id));
  },
  'add-alimento': (el) => {
    const campo = $(`[data-novo="${el.dataset.grupo}"]`, janela);
    const nome = campo.value.trim();
    if (!nome) return campo.focus();
    const id = `meu-${Date.now().toString(36)}`;
    estado.cardapio.adicionados.push({ id, nome, grupo: el.dataset.grupo });
    estado.cardapio.marcados.push(id);
    salvar();
    redesenharLista();
  },
  'tirar-alimento': (el) => {
    const c = estado.cardapio;
    c.adicionados = c.adicionados.filter((a) => a.id !== el.dataset.id);
    c.marcados = c.marcados.filter((x) => x !== el.dataset.id);
    salvar();
    redesenharLista();
  },
  'abrir-refeicao': (el) => {
    const r = REFEICOES.find((x) => x.id === el.dataset.ref);
    const op = Number(el.dataset.op);
    editando = { ref: r.id, op, itens: structuredClone(R.itensDaOpcao(estado.cardapio, r, op)) };
    abrir(T.conteudoRefeicao(editando.ref, editando.op, editando.itens));
  },
  'tirar-item': (el) => { editando.itens.splice(Number(el.dataset.n), 1); redesenharRefeicao(); },
  'add-item': () => { editando.itens.push({ t: '' }); redesenharRefeicao(); [...janela.querySelectorAll('[data-campo="item"]')].at(-1).focus(); },
  restaurar: () => { editando.itens = structuredClone(REFEICOES.find((x) => x.id === editando.ref).opcoes[editando.op]); redesenharRefeicao(); },
  'salvar-refeicao': () => {
    const chave = `${editando.ref}-${editando.op}`;
    const itens = editando.itens.filter((x) => x.slot || x.t.trim());
    const original = REFEICOES.find((x) => x.id === editando.ref).opcoes[editando.op];
    if (JSON.stringify(itens) === JSON.stringify(original)) delete estado.cardapio.editadas[chave];
    else estado.cardapio.editadas[chave] = itens;
    if (salvar()) avisar('Refeição salva.');
    fechar();
    mostrar();
  },
  // Histórico
  'apagar-sessao': async (el) => {
    const x = estado.sessoes.find((y) => y.id === el.dataset.id);
    if (x && await confirmar('Apagar este treino?', `${TREINOS[x.tipo].nome}, em ${R.dataCurta(x.data)}. Não dá para desfazer.`, 'Apagar')) { estado.sessoes = estado.sessoes.filter((y) => y !== x); salvar(); mostrar(); }
  },
};

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-acao]');
  if (el) acoes[el.dataset.acao]?.(el);
  else if (ev.target === janela) fechar();
  if (ev.target.closest('dialog a[href^="#"]')) fechar();
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && ev.target.matches('[data-novo]')) acoes['add-alimento']({ dataset: { grupo: ev.target.dataset.novo } });
  if (ev.key === 'Enter' && ev.target.id === 'outro-ml') acoes['beber-outro']();
  if (ev.key === 'Enter' && ev.target.id === 'novo-peso') acoes['salvar-peso']();
});

document.addEventListener('input', (ev) => {
  const el = ev.target;
  const campo = el.dataset.campo;
  if (campo === 'valor') {
    const cartao = cartaoDe(el);
    mudarRascunho((r) => { r.itens[cartao.dataset.ex].valor = el.value; });
    $('.erro', cartao).hidden = !el.value.trim() || R.lerNumero(el.value) != null;
  } else if (['obs', 'distancia', 'min', 'seg'].includes(campo)) {
    mudarRascunho((r) => { r[campo] = el.value; });
    const erro = $('.erro', el.closest('.cartao'));
    if (erro) erro.hidden = true;
  } else if (campo === 'item') editando.itens[Number(el.dataset.n)].t = el.value;
});

document.addEventListener('change', (ev) => {
  const el = ev.target;
  const campo = el.dataset.campo;
  if (campo === 'feito') { mudarRascunho((r) => { r.itens[cartaoDe(el).dataset.ex].feito = el.checked; }); redesenharExercicio(cartaoDe(el)); }
  else if (campo === 'semParar') mudarRascunho((r) => { r.semParar = el.checked; });
  else if (campo === 'data') mudarRascunho((r) => { r.data = el.value || R.dataISO(); });
  else if (campo === 'agenda') { estado.agenda = R.trocarDia(estado.agenda, el.dataset.dia, el.value || null); salvar(); janela.innerHTML = T.conteudoAgenda(); mostrar(); }
  else if (campo === 'ex-grafico') { exGrafico = el.value; const y = scrollY; mostrar(); scrollTo(0, y); }
  else if (campo === 'trocar' && el.value) { editando.itens[Number(el.dataset.n)].t = el.value; redesenharRefeicao(); }
  else if (campo === 'importar') importar(el);
});

// ---------- Início ----------
$('.abas').innerHTML = [['inicio', 'Início', I.casa], ['treinos', 'Treinos', I.halter], ['cardapio', 'Cardápio', I.prato], ['evolucao', 'Evolução', I.grafico]]
  .map(([h, n, i]) => `<a href="#${h}">${i}<span>${n}</span></a>`).join('');
quandoFalhar(() => avisar('Não consegui salvar. Libere espaço no celular e exporte um backup.'));
addEventListener('hashchange', () => { if (rota().nome === 'cardapio') diaCardapio = R.dataISO(); mostrar({ topo: true }); });
let largura = innerWidth;
addEventListener('resize', () => { if (innerWidth !== largura && rota().nome === 'evolucao') graficos(); largura = innerWidth; });
document.addEventListener('visibilitychange', () => {
  // Ao voltar em outro dia, atualiza o treino e o cardápio de hoje
  if (document.visibilityState === 'visible' && mostrar.dia !== R.dataISO()) { mostrar.dia = R.dataISO(); if (['inicio', 'treinos', 'cardapio', 'agua'].includes(rota().nome)) { diaCardapio = mostrar.dia; mostrar(); } }
});
mostrar.dia = R.dataISO();
document.fonts?.ready.then(() => { if (rota().nome === 'evolucao') graficos(); });
navigator.storage?.persist?.();
if ('serviceWorker' in navigator) {
  const jaInstalado = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then((r) => {
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => {}); });
  }).catch((e) => console.error('Modo sem internet indisponível', e));
  // Versão nova: troca na hora se ela estiver no Início; senão, avisa para não atrapalhar o treino
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!jaInstalado) return;
    if (rota().nome === 'inicio' && !janela.open) location.reload();
    else avisar('Atualização pronta. Feche e abra o app.');
  });
}
mostrar();
