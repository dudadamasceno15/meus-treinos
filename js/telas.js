// Monta o HTML de cada tela. Todo texto digitado passa por esc().
import { EXERCICIOS, TREINOS, DIAS, PLANO_CORRIDA, COMO_FOI, SENTIR, FRASES, GRUPOS_LISTA, LISTA_ALIMENTOS, REFEICOES, TROCAS, SERIES, AGUA, VERSAO } from './conteudo.js';
import * as R from './regras.js';
import { estado, PERFIL } from './dados.js';
import { icones as I } from './icones.js';
import { linkVideo } from './videos.js';

export const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DIA_CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const diaSemana = (iso) => R.lerData(iso).getDay();
const hojeISO = () => R.dataISO();
const relatorioPeso = () => R.analisePeso(estado.pesos, hojeISO(), PERFIL.meta);
const pesoParado = () => ['parado', 'caindo'].includes(relatorioPeso().status);
const iconeTreino = (t) => (t == null ? I.lua : TREINOS[t].tipo === 'corrida' ? I.tenis : I.halter);
const duracao = (seg) => `${Math.floor(seg / 60)}:${String(Math.round(seg % 60)).padStart(2, '0')}`;

const cabecalho = (titulo, sub = '', voltar = '') => `
  <header class="topo">
    ${voltar ? `<a class="voltar" href="${voltar}" aria-label="Voltar">${I.voltar}</a>` : ''}
    <div><h1>${titulo}</h1>${sub ? `<p>${sub}</p>` : ''}</div>
    <span class="laco">${I.laco}</span>
  </header>`;

const barra = (fracao, rotulo) => {
  const p = Math.round(fracao * 100);
  return `<div class="barra" role="progressbar" aria-label="${rotulo}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}">
    <div class="barra-cheia" style="width:${p}%"></div><span class="barra-coracao" style="left:${p}%">${I.coracao}</span></div>`;
};

// ---------- Início ----------
export function telaInicio({ mostrarInstalar }) {
  const hoje = hojeISO();
  const semana = R.semanaAtual(estado.agenda, estado.sessoes, hoje);
  const dia = semana.find((d) => d.hoje);
  const peso = relatorioPeso();
  const cor = R.statusCorrida(estado.corrida, estado.sessoes);
  const frase = FRASES[Math.abs(R.diasEntre('2026-01-01', hoje)) % FRASES.length];
  const pendente = semana.find((d) => d.passou && d.treino && !d.feito);
  const rascunho = Object.keys(estado.rascunhos)[0];

  const cartaoTreino = () => {
    if (rascunho) return cartaoDia('Treino em andamento', rascunho, 'Continuar treino');
    if (dia.treino && !dia.feito) return cartaoDia('Treino de hoje', dia.treino, 'Começar treino');
    const feito = dia.treino && dia.feito;
    return `<section class="cartao destaque">
      <span class="etiqueta">${feito ? 'Treino de hoje' : 'Hoje'}</span>
      <h2>${feito ? 'Treino concluído!' : 'Dia de descanso'}</h2>
      <p>${feito ? 'Agora é comer bem e descansar.' : 'Descanse, beba água e coma direitinho.'}</p>
      ${pendente ? `<a class="botao claro" href="#treino/${pendente.treino}">Fazer ${TREINOS[pendente.treino].nome}, de ${DIAS[diaSemana(pendente.data)].toLowerCase()}</a>` : ''}
    </section>`;
  };

  const seg = R.diasEntre(estado.ultimoBackup ?? estado.primeiroUso, hoje);
  return `
  <header class="topo inicio"><div><h1>Oi! Que bom te ver</h1><p>${frase}</p></div><span class="laco">${I.laco}</span></header>
  ${cartaoTreino()}
  ${cartaoAgua()}
  <section class="cartao">
    <h2>Sua semana</h2>
    <ol class="semana">${semana.map((d) => `
      <li class="${d.feito ? 'feito' : ''} ${d.hoje ? 'hoje' : ''}">
        <span>${DIA_CURTO[diaSemana(d.data)]}</span>
        <i>${d.feito ? I.coracao : iconeTreino(d.treino)}</i>
        <small>${d.treino ? { A: 'A', B: 'B', C: 'C', R1: 'Corrida', R2: 'Corrida' }[d.treino] : 'Livre'}</small>
      </li>`).join('')}</ol>
  </section>
  <section class="cartao">
    <div class="linha"><h2>Meta de peso</h2><button class="botao mini" data-acao="abrir-peso">Atualizar</button></div>
    <p class="numerao">${R.fmt(peso.atual)} <small>kg</small></p>
    ${barra(R.progressoPeso(peso.atual, PERFIL.pesoInicial, PERFIL.meta), 'Progresso até 52 kg')}
    <div class="pontas"><span>${PERFIL.pesoInicial} kg</span><span>${PERFIL.meta} kg</span></div>
    <p class="nota">${peso.texto}</p>
  </section>
  <section class="cartao">
    <div class="linha"><h2>Meus primeiros 5 km</h2><a class="botao mini" href="#corrida">Ver plano</a></div>
    <p class="numerao">${cor.meta ? 'Conseguiu!' : `Semana ${cor.semana} <small>de ${PLANO_CORRIDA.length}</small>`}</p>
    ${barra(cor.progresso, 'Progresso até 5 km')}
    <div class="pontas"><span>Início</span><span>5 km</span></div>
    <p class="nota">${cor.maior ? `Maior distância até agora, com caminhada: ${R.fmt(cor.maior, 2)} km.` : 'Registre sua primeira corrida para ver a distância aqui.'}</p>
  </section>
  ${mostrarInstalar ? `<section class="cartao aviso"><h2>Instale antes de registrar</h2>
    <p>Deixe o app na tela inicial do celular. No iPhone, o que você anota no Safari não passa para o app instalado.</p>
    <p><b>iPhone:</b> Compartilhar e depois Adicionar à Tela de Início.<br><b>Android:</b> menu do Chrome e depois Instalar app.</p>
    <button class="botao claro" data-acao="dispensar-instalar">Entendi</button></section>` : ''}
  ${estado.sessoes.length && seg >= 7 ? `<section class="cartao aviso"><h2>Hora do backup</h2>
    <p>${estado.ultimoBackup ? `Seu último backup foi há ${seg} dias.` : 'Você ainda não fez um backup.'} Seus dados ficam só neste celular.</p>
    <button class="botao claro" data-acao="exportar">Exportar backup</button></section>` : ''}`;
}

const cartaoDia = (rotulo, t, botao) => {
  const tr = TREINOS[t];
  const texto = tr.tipo === 'forca'
    ? `${tr.foco} · ${tr.exercicios.length} exercícios · ${SERIES} séries`
    : `Semana ${estado.corrida.semana}: ${R.resumoCorrida(estado.corrida.semana, t)}`;
  return `<section class="cartao destaque"><span class="etiqueta">${rotulo}</span><h2>${tr.nome}</h2><p>${texto}</p>
    <a class="botao" href="#treino/${t}">${botao}</a></section>`;
};

// ---------- Hidratação ----------
const botoesAgua = () => `<div class="copos">${AGUA.copos.map(([ml, nome]) => `<button data-acao="beber" data-ml="${ml}">${I.gota}<b>+${ml} ml</b><small>${nome}</small></button>`).join('')}</div>`;

function cartaoAgua() {
  const a = R.aguaDoDia(estado, hojeISO());
  return `<section class="cartao agua"><div class="linha"><h2>Hidratação</h2><a class="botao mini" href="#agua">Ver mais</a></div>
    <p class="numerao">${R.litros(a.total)} <small>de ${R.litros(a.meta)}</small></p>
    ${barra(a.fracao, 'Água de hoje')}
    <p class="nota">${a.bateu ? 'Meta de hoje batida!' : `Faltam ${R.litros(a.meta - a.total)}.`}</p>
    ${botoesAgua()}</section>`;
}

export function telaAgua() {
  const hoje = hojeISO();
  const a = R.aguaDoDia(estado, hoje);
  const m = R.metaAgua(estado, hoje);
  const dias = Array.from({ length: 7 }, (_, n) => R.aguaDoDia(estado, R.somarDias(hoje, -n)));
  const batidas = dias.filter((d) => d.bateu).length;
  return `${cabecalho('Hidratação', 'Um golinho de cada vez', '#inicio')}
  <section class="cartao destaque agua"><span class="etiqueta">Meta de hoje</span>
    <p class="numerao">${R.litros(a.total)} <small>de ${R.litros(a.meta)}</small></p>
    ${barra(a.fracao, 'Água de hoje')}
    <p>${a.bateu ? '<b>Meta batida!</b> Continue bebendo só se tiver sede.' : `Faltam ${R.litros(a.meta - a.total)}.`}</p>
    ${botoesAgua()}
    <div class="linha"><label for="outro-ml"><b>Outra quantidade (ml)</b></label><span class="tempo"><input id="outro-ml" class="curto" type="text" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="250"><button class="botao mini" data-acao="beber-outro">Somar</button></span></div>
    <p class="erro" hidden></p>
    ${a.goles.length ? `<button class="link" data-acao="desfazer-agua">Desfazer o último (${a.goles.at(-1)} ml)</button>` : ''}</section>
  <section class="cartao"><h2>Últimos 7 dias</h2><p class="nota">${batidas === 1 ? 'Meta batida em 1 dia.' : `Meta batida em ${batidas} dias.`}</p>
    <ul class="agua-dias">${dias.map((d) => `<li><span>${d.data === hoje ? 'Hoje' : DIA_CURTO[diaSemana(d.data)]}</span><div class="trilho"><div style="width:${Math.round(d.fracao * 100)}%"></div></div><b>${R.litros(d.total)}</b><i>${d.bateu ? I.coracao : ''}</i></li>`).join('')}</ul></section>
  <section class="cartao"><h2>Como a meta é calculada</h2>
    <p>${estado.agua.meta ? `Você escolheu ${R.litros(m.base)} por dia` : `${AGUA.porKg} ml por kg de peso: ${R.litros(m.base)}`}${m.extra ? `, mais ${m.extra} ml pelo treino de hoje` : ''}.</p>
    <ul class="pontos"><li>Dia de musculação: +${AGUA.extraForca} ml</li><li>Dia de corrida: +${AGUA.extraCorrida} ml</li><li>Beba aos poucos ao longo do dia, e um pouco mais no calor.</li></ul>
    <p class="nota">É uma estimativa. Se você tem problema nos rins ou no coração, siga a orientação do seu médico.</p>
    <button class="botao claro" data-acao="abrir-meta-agua">Mudar a meta</button></section>`;
}

export const conteudoMetaAgua = () => `<h2>Meta de água</h2><p>Escolha a base do dia. O reforço dos dias de treino é somado a ela.</p>
  <label class="campo linha"><b>Base por dia (ml)</b><input class="curto" id="meta-agua" type="text" inputmode="numeric" autocomplete="off" maxlength="4" value="${R.metaAgua(estado, hojeISO()).base}"></label>
  <p class="erro" hidden></p>
  <div class="botoes"><button class="botao claro" data-acao="meta-agua-auto">Calcular pelo peso</button><button class="botao" data-acao="salvar-meta-agua">Salvar</button></div>`;

// ---------- Treinos ----------
export function telaTreinos() {
  const semana = R.semanaAtual(estado.agenda, estado.sessoes, hojeISO());
  return `${cabecalho('Treinos', '5 por semana, no seu ritmo')}
  <ul class="lista-treinos">${semana.map((d) => {
    const t = TREINOS[d.treino];
    const dentro = `<i class="bolha">${d.feito ? I.coracao : iconeTreino(d.treino)}</i>
      <div><small>${DIAS[diaSemana(d.data)]}${d.hoje ? ' · hoje' : ''}${d.feito ? ' · concluído' : ''}</small><b>${t ? t.nome : 'Descanso'}</b>${t ? `<span>${t.foco}</span>` : ''}</div>`;
    return `<li class="${d.hoje ? 'hoje' : ''} ${d.feito ? 'feito' : ''}">${t ? `<a href="#treino/${d.treino}">${dentro}</a>` : `<div class="parado">${dentro}</div>`}</li>`;
  }).join('')}</ul>
  <div class="botoes"><button class="botao claro" data-acao="abrir-agenda">Trocar os dias</button><a class="botao claro" href="#corrida">Plano de corrida</a></div>
  <section class="cartao"><h2>Quando aumentar a carga</h2>
    <p>Suba o peso só quando completar todas as séries com 12 repetições e boa técnica. O app compara com seus últimos treinos e te avisa.</p>
    <p class="nota">Pare se sentir dor forte, tontura ou falta de ar fora do normal, e procure ajuda.</p></section>`;
}

export function conteudoAgenda() {
  return `<h2>Trocar os dias</h2><p>Escolha o treino de cada dia. Os dois dias trocam de lugar.</p>
  <div class="campos">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<label class="linha">${DIAS[d]}
    <select data-campo="agenda" data-dia="${d}"><option value="">Descanso</option>${Object.entries(TREINOS).map(([k, t]) => `<option value="${k}" ${estado.agenda[d] === k ? 'selected' : ''}>${t.nome}</option>`).join('')}</select></label>`).join('')}</div>
  <div class="botoes"><button class="botao claro" data-acao="agenda-padrao">Voltar ao padrão</button><button class="botao" data-acao="fechar">Pronto</button></div>`;
}

/** Junta o rascunho salvo com o padrão do dia. */
export function rascunhoDe(tipo) {
  const salvo = estado.rascunhos[tipo] ?? {};
  const base = { data: salvo.data ?? hojeISO(), obs: String(salvo.obs ?? '') };
  if (TREINOS[tipo].tipo === 'corrida') return { ...base, distancia: String(salvo.distancia ?? ''), min: String(salvo.min ?? ''), seg: String(salvo.seg ?? ''), sentir: salvo.sentir ?? null, semParar: salvo.semParar === true };
  const itens = {};
  for (const id of TREINOS[tipo].exercicios) {
    const ult = R.historicoDe(estado.sessoes, id).at(-1);
    const antes = salvo.itens?.[id] ?? {};
    itens[id] = { valor: String(antes.valor ?? (ult ? R.fmt(ult.valor).replace('.', '') : '')), feito: antes.feito === true, como: antes.como ?? null };
  }
  return { ...base, itens };
}

export function cartaoExercicio(tipo, id, n) {
  const ex = EXERCICIOS[id];
  const r = rascunhoDe(tipo).itens[id];
  const hoje = hojeISO();
  const hist = R.historicoDe(estado.sessoes, id);
  const ult = hist.at(-1);
  const dica = R.dicaDeCarga(id, estado.sessoes, hoje, { pesoParado: pesoParado() });
  const evo = R.evolucaoDe(hist, hoje);
  const video = linkVideo(id, ex.nome);
  const reps = ex.unidade === 's' ? `${SERIES}x até ${ex.teto} s` : ex.unidade === 'reps' ? `${SERIES}x 6 a 12` : `${SERIES}x 10 a 12`;
  const rotulo = { kg: 'Carga (kg)', 'kg cada': 'Carga por halter (kg)', s: 'Tempo (segundos)', reps: 'Repetições por lado' }[ex.unidade];
  const ultimos = hist.slice(-3).map((h) => R.fmt(h.valor)).join(' → ');
  const usar = R.fmt(dica.valor).replace('.', '');
  return `<article class="cartao exercicio ${r.feito ? 'feito' : ''}" data-ex="${id}">
    <div class="linha"><h2><span class="num">${n}</span>${ex.nome}</h2>
      <label class="feito-caixa"><input type="checkbox" data-campo="feito" ${r.feito ? 'checked' : ''}><i>${I.check}</i><span>Feito</span></label></div>
    <div class="fichas"><span>${reps}${ex.porLado ? ` (${ex.porLado})` : ''}</span><button data-acao="descanso" data-seg="${ex.descanso}">${I.relogio}Descanso ${ex.descanso} s</button>
      <a href="${esc(video.url)}" target="_blank" rel="noopener">${I.play}${video.busca ? 'Buscar vídeo' : 'Ver vídeo'}</a></div>
    <details ${hist.length ? '' : 'open'}><summary>Como fazer</summary><ol>${ex.como.map((c) => `<li>${c}</li>`).join('')}</ol><p class="nota"><b>Atenção:</b> ${ex.cuidado}</p></details>
    <div class="dica ${dica.tipo}"><i>${I.brilho}</i><div><b>${dica.titulo}</b><p>${dica.motivo}</p>
      ${evo && hist.length > 1 ? `<p class="nota">Últimos treinos: ${ultimos}${SUF[ex.unidade]}${evo.total > 0 ? ` · +${R.comUnidade(evo.total, ex)} desde o início` : ''}</p>` : ''}</div></div>
    <div class="carga"><label for="v-${id}">${rotulo}<small>${ult ? `Última: ${R.comUnidade(ult.valor, ex)} em ${R.dataCurta(ult.data)}` : 'Primeira vez'}</small></label>
      <div class="passo"><button data-acao="menos" aria-label="Diminuir ${ex.nome}">−</button>
      <input id="v-${id}" type="text" inputmode="decimal" autocomplete="off" maxlength="6" placeholder="0" data-campo="valor" value="${esc(r.valor)}">
      <button data-acao="mais" aria-label="Aumentar ${ex.nome}">+</button></div></div>
    <p class="erro" hidden>Use só números, como 32,5.</p>
    ${R.lerNumero(r.valor) !== dica.valor && !r.feito ? `<button class="link" data-acao="usar" data-valor="${usar}">Usar a sugestão: ${R.comUnidade(dica.valor, ex)}</button>` : ''}
    ${r.feito ? `<fieldset class="como"><legend>Como foi? <small>Fácil e na medida valem só se você completou tudo com boa técnica.</small></legend>
      ${Object.entries(COMO_FOI).map(([k, t]) => `<button data-acao="como" data-como="${k}" aria-pressed="${r.como === k}">${t}</button>`).join('')}</fieldset>` : ''}
  </article>`;
}
const SUF = { kg: ' kg', 'kg cada': ' kg cada', s: ' s', reps: ' reps' };

const avisoRascunho = (tipo, r) => (estado.rascunhos[tipo] && r.data < hojeISO()
  ? `<section class="cartao aviso"><p>Este treino foi começado em ${R.dataCurta(r.data)}.</p><button class="botao claro" data-acao="recomecar">Começar de novo hoje</button></section>` : '');

const fimTreino = (r, exemplo) => `
  <section class="cartao"><label class="campo"><b>Observações</b><textarea data-campo="obs" rows="3" maxlength="2000" placeholder="${exemplo}">${esc(r.obs)}</textarea></label>
  <label class="campo linha"><b>Data do treino</b><input type="date" data-campo="data" max="${hojeISO()}" value="${esc(r.data)}"></label></section>
  <button class="botao grande" data-acao="concluir">${I.coracao}Concluir treino</button>`;

export function telaForca(tipo) {
  const t = TREINOS[tipo];
  const r = rascunhoDe(tipo);
  const vezes = R.vezesFeitas(estado.sessoes, tipo);
  return `${cabecalho(t.nome, t.foco, '#treinos')}
  <p class="faixa">${vezes < 2 ? `Semana de adaptação ${vezes + 1} de 2: 3 séries com carga leve, foco na execução.` : '3 séries. Suba a carga só com boa técnica.'}</p>
  <p class="contagem" aria-live="polite">${contagem(tipo)}</p>
  ${avisoRascunho(tipo, r)}
  <div id="exercicios">${t.exercicios.map((id, n) => cartaoExercicio(tipo, id, n + 1)).join('')}</div>
  ${fimTreino(r, 'Ex.: senti mais o glúteo hoje, dormi pouco')}`;
}
export const contagem = (tipo) => {
  const itens = Object.values(rascunhoDe(tipo).itens);
  return `${itens.filter((x) => x.feito).length} de ${itens.length} exercícios feitos`;
};

export function telaCorridaTreino(tipo) {
  const t = TREINOS[tipo];
  const r = rascunhoDe(tipo);
  const sem = estado.corrida.semana;
  const etapas = R.etapasCorrida(sem, tipo);
  const total = Math.round(etapas.reduce((a, e) => a + e.seg, 0) / 60);
  const ult = estado.sessoes.filter((x) => TREINOS[x.tipo].tipo === 'corrida' && x.distancia).sort((a, b) => a.data.localeCompare(b.data)).at(-1);
  const final = PLANO_CORRIDA[sem - 1][tipo] === 'final';
  return `${cabecalho(t.nome, `Semana ${sem} de ${PLANO_CORRIDA.length}`, '#treinos')}
  ${avisoRascunho(tipo, r)}
  <section class="cartao destaque"><h2>${R.resumoCorrida(sem, tipo)}</h2>
    <ol class="etapas"><li><b>5 min</b> de caminhada para aquecer</li><li><b>Parte principal:</b> trote leve, em um ritmo em que dê para conversar</li><li><b>5 min</b> de caminhada para desaquecer, e alongue as pernas</li></ol>
    <p>${final ? 'Se precisar, caminhe um pouco e volte a trotar.' : `Total: cerca de ${total} min.`}</p>
    <div id="cronometro-corrida"></div>
    <p class="nota">Deixe esta tela aberta: o app avisa quando trocar de etapa.</p></section>
  <section class="cartao"><h2>Como foi?</h2>
    ${ult ? `<p class="nota">Última corrida: ${R.fmt(ult.distancia, 2)} km${ult.tempo ? ` em ${duracao(ult.tempo)}` : ''}.</p>` : ''}
    <label class="campo linha"><b>Distância total (km)</b><input class="curto" type="text" inputmode="decimal" autocomplete="off" maxlength="6" placeholder="0,0" data-campo="distancia" value="${esc(r.distancia)}"></label>
    <div class="campo linha"><b>Tempo total</b><span class="tempo"><input class="curto" type="text" inputmode="numeric" maxlength="3" placeholder="min" aria-label="Minutos" data-campo="min" value="${esc(r.min)}">:<input class="curto" type="text" inputmode="numeric" maxlength="2" placeholder="seg" aria-label="Segundos" data-campo="seg" value="${esc(r.seg)}"></span></div>
    <p class="erro" hidden></p>
    <fieldset class="como"><legend>Como me senti</legend>${Object.entries(SENTIR).map(([k, x]) => `<button data-acao="sentir" data-como="${k}" aria-pressed="${r.sentir === k}">${x}</button>`).join('')}</fieldset>
    <label class="linha marcar"><input type="checkbox" data-campo="semParar" ${r.semParar ? 'checked' : ''}><span>Corri 5 km ou mais sem caminhar no meio</span></label></section>
  ${fimTreino(r, 'Ex.: corri na esteira, a última volta foi difícil')}`;
}

export function telaPlanoCorrida() {
  const c = R.statusCorrida(estado.corrida, estado.sessoes);
  const ultima = c.semana === PLANO_CORRIDA.length;
  return `${cabecalho('Plano de corrida', 'Da caminhada aos 5 km', '#treinos')}
  <section class="cartao destaque"><span class="etiqueta">Você está aqui</span><h2>Semana ${c.semana} de ${PLANO_CORRIDA.length}</h2>
    ${barra(c.progresso, 'Progresso até 5 km')}
    ${['R1', 'R2'].map((t) => `<a class="corrida-item" href="#treino/${t}"><i class="bolha">${c.feitas[t] ? I.coracao : I.tenis}</i><div><b>${TREINOS[t].nome}${c.feitas[t] ? ' · feita' : ''}</b><span>${R.resumoCorrida(c.semana, t)}</span></div></a>`).join('')}
    ${c.completa ? `<p><b>${c.pesada ? 'Esta semana foi puxada. Que tal repetir antes de avançar?' : ultima ? 'Você terminou o plano!' : 'Semana completa! Pode avançar.'}</b></p>
    <div class="botoes">${ultima ? '' : `<button class="botao ${c.pesada ? 'claro' : ''}" data-acao="semana" data-semana="${c.semana + 1}">Ir para a semana ${c.semana + 1}</button>`}
      <button class="botao ${c.pesada ? '' : 'claro'}" data-acao="semana" data-semana="${c.semana}">Repetir a semana ${c.semana}</button></div>` : ''}</section>
  <section class="cartao"><h2>As 10 semanas</h2><p class="nota">Está difícil ou fácil demais? Toque em uma semana para ir até ela.</p>
    <ol class="semanas">${PLANO_CORRIDA.map((_, n) => `<li><button data-acao="semana" data-semana="${n + 1}" aria-current="${n + 1 === c.semana}"><b>${n + 1}</b><span>${[...new Set([R.resumoCurto(n + 1, 'R1'), R.resumoCurto(n + 1, 'R2')])].join('<br>')}</span></button></li>`).join('')}</ol></section>`;
}

// ---------- Cardápio ----------
export function telaCardapio(data) {
  const hoje = hojeISO();
  const seg = R.segundaDe(hoje);
  const { diaCorrida, refeicoes } = R.cardapioDoDia(estado.cardapio, data, estado.agenda);
  return `${cabecalho('Cardápio', 'Comida de verdade, do seu jeito')}
  <div class="dias">${Array.from({ length: 7 }, (_, n) => R.somarDias(seg, n)).map((d) => `<button data-acao="dia" data-dia="${d}" aria-pressed="${d === data}">${DIA_CURTO[diaSemana(d)]}<small>${R.dataCurta(d).slice(0, 2)}</small></button>`).join('')}</div>
  ${diaCorrida ? `<section class="cartao aviso corrida"><i>${I.tenis}</i><p><b>Dia de corrida: coma um pouco mais.</b> Faça um lanche com pão ou fruta 1 a 2 horas antes de correr.</p></section>` : ''}
  <button class="botao claro largo" data-acao="abrir-lista">${I.coracao}O que eu como (${estado.cardapio.marcados.length} marcados)</button>
  ${refeicoes.map((r) => `<section class="cartao refeicao"><div class="linha"><h2>${r.nome}</h2><button class="botao mini" data-acao="abrir-refeicao" data-ref="${r.id}" data-op="${r.opcao}">Trocar ou editar</button></div>
    <div class="opcoes">${Array.from({ length: r.total }, (_, n) => `<button data-acao="opcao" data-ref="${r.id}" data-op="${n}" aria-pressed="${n === r.opcao}">Opção ${n + 1}</button>`).join('')}</div>
    <ul>${r.itens.map((x) => `<li>${esc(x)}</li>`).join('') || '<li>Sem itens nesta opção.</li>'}${r.reforco ? `<li class="reforco">${r.reforco} <small>reforço da corrida</small></li>` : ''}</ul></section>`).join('')}
  <p class="nota centro">Este cardápio é uma sugestão geral para ganho de peso gradual e não substitui um nutricionista. Ajuste as porções à sua fome.</p>`;
}

export function conteudoLista() {
  const c = estado.cardapio;
  return `<h2>O que eu como</h2><p>Marque só o que você gosta. O cardápio usa apenas os marcados, e nada aqui é obrigatório.</p>
  ${Object.entries(GRUPOS_LISTA).map(([g, nome]) => `<fieldset class="marcados"><legend>${nome}</legend>
    ${LISTA_ALIMENTOS[g].map(([id, n]) => [id, n, false]).concat(c.adicionados.filter((a) => a.grupo === g).map((a) => [a.id, a.nome, true])).map(([id, n, meu]) => `<span class="ficha"><button data-acao="marcar" data-id="${esc(id)}" aria-pressed="${c.marcados.includes(id)}">${esc(n)}</button>${meu ? `<button class="tirar" data-acao="tirar-alimento" data-id="${esc(id)}" aria-label="Apagar ${esc(n)}">×</button>` : ''}</span>`).join('')}
    <div class="adicionar"><input type="text" maxlength="40" placeholder="Adicionar outro" aria-label="Adicionar em ${nome}" data-novo="${g}"><button class="botao mini" data-acao="add-alimento" data-grupo="${g}">Adicionar</button></div></fieldset>`).join('')}
  <button class="botao grande" data-acao="fechar">Pronto</button>`;
}

export function conteudoRefeicao(refId, op, itens) {
  const r = REFEICOES.find((x) => x.id === refId);
  const NOMES = { fruta: 'Fruta que eu marquei', legume: 'Legume que eu marquei', salada: 'Salada que eu marquei', extra: 'Extra que eu marquei' };
  return `<h2>${r.nome}</h2><p>Opção ${op + 1}. As mudanças ficam salvas nesta opção.</p>
  <ul class="editar">${itens.map((x, n) => `<li>${x.slot
    ? `<span class="slot">${NOMES[x.slot]}</span>`
    : `<input type="text" maxlength="120" aria-label="Alimento ${n + 1}" data-campo="item" data-n="${n}" value="${esc(x.t)}">
      ${TROCAS[x.g] ? `<select data-campo="trocar" data-n="${n}" aria-label="Trocar alimento ${n + 1}"><option value="">Trocar por...</option>${TROCAS[x.g].filter((t) => t !== x.t).map((t) => `<option>${esc(t)}</option>`).join('')}</select>` : ''}`}
    <button class="tirar" data-acao="tirar-item" data-n="${n}" aria-label="Tirar alimento ${n + 1}">${I.lixo}</button></li>`).join('')}</ul>
  <div class="botoes"><button class="botao claro" data-acao="add-item">Adicionar alimento</button><button class="botao claro" data-acao="restaurar">Voltar ao original</button></div>
  <button class="botao grande" data-acao="salvar-refeicao">Salvar</button>`;
}

// ---------- Evolução ----------
export const exerciciosComHistorico = () => Object.keys(EXERCICIOS).filter((id) => R.historicoDe(estado.sessoes, id).length);

export function telaEvolucao(exEscolhido) {
  const peso = relatorioPeso();
  const hoje = hojeISO();
  const comHist = exerciciosComHistorico();
  const corridas = estado.sessoes.filter((x) => TREINOS[x.tipo].tipo === 'corrida');
  const hist = [...estado.sessoes].sort((a, b) => b.data.localeCompare(a.data) || b.criadoEm - a.criadoEm);
  const ex = EXERCICIOS[exEscolhido];
  const evo = ex && R.evolucaoDe(R.historicoDe(estado.sessoes, exEscolhido), hoje);
  const dica = ex && R.dicaDeCarga(exEscolhido, estado.sessoes, hoje, { pesoParado: pesoParado() });
  const sinal = (v) => (v > 0 ? `+${R.fmt(v)}` : R.fmt(v));
  const vazio = (t) => `<p class="vazio">${I.brilho}${t}</p>`;
  return `${cabecalho('Evolução', 'Olha só o quanto você já fez')}
  <section class="cartao"><div class="linha"><h2>Peso</h2><button class="botao mini" data-acao="abrir-peso">Registrar</button></div>
    <div id="g-peso"></div><p class="nota">${peso.texto}</p>
    <details class="registros"><summary>Corrigir registros</summary><ul>${estado.pesos.map((p, n) => [p, n]).reverse().map(([p, n]) => `<li><span>${R.dataCurta(p.data)}/${p.data.slice(0, 4)}</span><b>${R.fmt(p.kg)} kg</b>${estado.pesos.length > 1 ? `<button class="tirar" data-acao="apagar-peso" data-n="${n}" aria-label="Apagar peso de ${R.dataCurta(p.data)}">${I.lixo}</button>` : ''}</li>`).join('')}</ul></details></section>
  <section class="cartao"><h2>Carga por exercício</h2>${comHist.length ? `
    <select class="largo" data-campo="ex-grafico" aria-label="Exercício">${comHist.map((id) => `<option value="${id}" ${id === exEscolhido ? 'selected' : ''}>${EXERCICIOS[id].nome}</option>`).join('')}</select>
    <div class="trio"><div><small>Início</small><b>${R.comUnidade(evo.inicial, ex)}</b></div><div><small>Agora</small><b>${R.comUnidade(evo.atual, ex)}</b></div><div><small>${evo.mes == null ? 'Desde o início' : 'Em 4 semanas'}</small><b>${sinal(evo.mes ?? evo.total)}</b></div></div>
    <div id="g-carga"></div>
    <div class="dica ${dica.tipo}"><i>${I.brilho}</i><div><b>Próximo treino: ${dica.titulo.replace(/^Hoje tente/, 'tente').replace(/^(Mantenha|Reduza|Comece)/, (m) => m.toLowerCase())}</b><p>${dica.motivo}</p></div></div>
    <details class="g-tabela"><summary>Resumo de todos os exercícios</summary><table>${comHist.map((id) => { const e = R.evolucaoDe(R.historicoDe(estado.sessoes, id), hoje); return `<tr><td>${EXERCICIOS[id].nome}</td><td>${R.fmt(e.inicial)} → ${R.comUnidade(e.atual, EXERCICIOS[id])}</td></tr>`; }).join('')}</table></details>` : vazio('Conclua seu primeiro treino de musculação para ver as cargas aqui.')}</section>
  <section class="cartao"><h2>Corridas</h2>${corridas.some((x) => x.distancia != null || x.tempo != null) ? '<h3>Distância</h3><div id="g-dist"></div><h3>Tempo</h3><div id="g-tempo"></div>' : vazio('Registre sua primeira corrida para ver os gráficos.')}</section>
  <section class="cartao"><h2>Histórico de treinos</h2>${hist.length ? `<ul class="historico">${hist.map((x) => `<li><details><summary><i class="bolha">${iconeTreino(x.tipo)}</i><div><b>${TREINOS[x.tipo].nome}</b><span>${DIAS[diaSemana(x.data)]}, ${R.dataCurta(x.data)}</span>${x.obs ? `<q>${esc(x.obs)}</q>` : ''}</div></summary>${detalheSessao(x)}
    <button class="link" data-acao="apagar-sessao" data-id="${esc(x.id)}">Apagar este treino</button></details></li>`).join('')}</ul>` : vazio('Seus treinos concluídos aparecem aqui.')}</section>
  <section class="cartao"><h2>Backup</h2><p>Seus dados ficam só neste celular. Exporte um arquivo toda semana e guarde no Drive ou no iCloud.</p>
    <p class="nota">${estado.ultimoBackup ? `Último backup: ${R.dataCurta(estado.ultimoBackup)}.` : 'Nenhum backup feito ainda.'}</p>
    <div class="botoes"><button class="botao" data-acao="exportar">Exportar backup</button><label class="botao claro">Importar backup<input type="file" accept=".json,application/json" data-campo="importar" class="oculto"></label></div></section>
  <section class="cartao"><div class="linha"><div><h2>Versão ${VERSAO}</h2><p class="nota">Seus dados não mudam ao atualizar.</p></div><button class="botao mini" data-acao="atualizar">Atualizar app</button></div></section>`;
}

function detalheSessao(x) {
  if (x.exercicios) return `<ul>${x.exercicios.map((e) => `<li>${EXERCICIOS[e.id].nome}: ${e.feito ? `${e.valor != null ? R.comUnidade(e.valor, EXERCICIOS[e.id]) : 'feito'}${e.como ? ` · ${COMO_FOI[e.como].toLowerCase()}` : ''}` : 'não feito'}</li>`).join('')}</ul>`;
  return `<ul>${x.distancia != null ? `<li>Distância: ${R.fmt(x.distancia, 2)} km</li>` : ''}${x.tempo != null ? `<li>Tempo: ${duracao(x.tempo)}</li>` : ''}${x.sentir ? `<li>Como me senti: ${SENTIR[x.sentir].toLowerCase()}</li>` : ''}${x.semanaCorrida ? `<li>Semana ${x.semanaCorrida} do plano</li>` : ''}</ul>`;
}

export const conteudoPeso = () => `<h2>Registrar peso</h2><p>De preferência 1 vez por semana, de manhã e em jejum.</p>
  <label class="campo linha"><b>Peso (kg)</b><input class="curto" id="novo-peso" type="text" inputmode="decimal" autocomplete="off" maxlength="6" placeholder="${R.fmt(estado.pesos.at(-1).kg)}"></label>
  <label class="campo linha"><b>Data</b><input type="date" id="data-peso" max="${hojeISO()}" value="${hojeISO()}"></label>
  <p class="erro" hidden></p>
  <div class="botoes"><button class="botao claro" data-acao="fechar">Cancelar</button><button class="botao" data-acao="salvar-peso">Salvar</button></div>`;
