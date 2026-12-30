// Gráfico de linha em SVG: uma série por gráfico, toque para ver o valor e tabela com todos os dados.
import { dataCurta, diasEntre, fmt } from './regras.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (nome, attrs = {}, texto) => {
  const n = document.createElementNS(NS, nome);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (texto != null) n.textContent = texto;
  return n;
};

function marcas(min, max) {
  const bruto = (max - min) / 3;
  const base = 10 ** Math.floor(Math.log10(bruto));
  const passo = [1, 2, 2.5, 5, 10].map((m) => m * base).find((p) => p >= bruto);
  const saida = [];
  for (let v = Math.floor(min / passo) * passo; v < max + passo * 0.999; v += passo) saida.push(Number(v.toFixed(6)));
  return saida;
}

/** pontos: [{ data, valor }] em ordem de data. */
export function desenhar(alvo, { pontos, unidade, titulo, meta, formatar = (v) => `${fmt(v, 2)} ${unidade}` }) {
  alvo.replaceChildren();
  alvo.classList.add('grafico');
  const L = Math.max(260, alvo.clientWidth);
  const A = 200;
  const m = { t: 22, r: 16, b: 26, l: 36 };
  const valores = pontos.map((p) => p.valor).concat(meta ?? []);
  let min = Math.min(...valores);
  let max = Math.max(...valores);
  if (min === max) { min = Math.max(0, min - 1); max += 1; }
  const ticks = marcas(min, max);
  min = ticks[0];
  max = ticks.at(-1);

  const total = diasEntre(pontos[0].data, pontos.at(-1).data);
  const x = (p, n) => {
    if (pontos.length === 1) return (m.l + L - m.r) / 2;
    const fracao = total ? diasEntre(pontos[0].data, p.data) / total : n / (pontos.length - 1);
    return m.l + 6 + fracao * (L - m.l - m.r - 12);
  };
  const y = (v) => m.t + (1 - (v - min) / (max - min)) * (A - m.t - m.b);
  const xy = pontos.map((p, n) => [x(p, n), y(p.valor)]);

  const svg = el('svg', { viewBox: `0 0 ${L} ${A}`, width: L, height: A, role: 'img', 'aria-label': `${titulo}. Último valor: ${formatar(pontos.at(-1).valor)}` });
  for (const t of ticks) {
    svg.append(el('line', { x1: m.l, x2: L - m.r, y1: y(t), y2: y(t), class: 'g-grade' }));
    svg.append(el('text', { x: m.l - 7, y: y(t) + 4, 'text-anchor': 'end', class: 'g-eixo' }, fmt(t, 2)));
  }
  if (meta != null) {
    svg.append(el('line', { x1: m.l, x2: L - m.r, y1: y(meta), y2: y(meta), class: 'g-meta' }));
    svg.append(el('text', { x: L - m.r, y: y(meta) - 6, 'text-anchor': 'end', class: 'g-rotulo' }, `Meta: ${formatar(meta)}`));
  }
  const datas = pontos.length > 1 ? [0, pontos.length - 1] : [0];
  for (const n of datas) svg.append(el('text', { x: xy[n][0], y: A - 6, 'text-anchor': pontos.length === 1 ? 'middle' : n ? 'end' : 'start', class: 'g-eixo' }, dataCurta(pontos[n].data)));

  if (xy.length > 1) {
    const linha = xy.map(([a, b], n) => `${n ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`).join('');
    svg.append(el('path', { d: `${linha}L${xy.at(-1)[0]} ${y(min)}L${xy[0][0]} ${y(min)}Z`, class: 'g-area' }));
    svg.append(el('path', { d: linha, class: 'g-linha' }));
  }
  const mira = el('line', { y1: m.t, y2: A - m.b, class: 'g-mira', visibility: 'hidden' });
  svg.append(mira);
  const muitos = xy.length > 14;
  xy.forEach(([a, b], n) => { if (!muitos || n === xy.length - 1) svg.append(el('circle', { cx: a, cy: b, r: 4.5, class: 'g-ponto' })); });
  const foco = el('circle', { r: 6.5, class: 'g-ponto', visibility: 'hidden' });
  svg.append(foco);
  const [ux, uy] = xy.at(-1);
  const acima = meta == null || Math.abs(uy - y(meta)) > 30 || uy > y(meta) + 22;
  svg.append(el('text', { x: pontos.length === 1 ? ux : ux + 4, y: acima ? uy - 11 : uy + 20, 'text-anchor': pontos.length === 1 ? 'middle' : 'end', class: 'g-valor' }, formatar(pontos.at(-1).valor)));

  const dica = document.createElement('div');
  dica.className = 'g-dica';
  dica.hidden = true;
  const forte = document.createElement('strong');
  const pequeno = document.createElement('span');
  dica.append(forte, pequeno);

  const mostrar = (n) => {
    const [a, b] = xy[n];
    mira.setAttribute('x1', a); mira.setAttribute('x2', a); mira.setAttribute('visibility', 'visible');
    foco.setAttribute('cx', a); foco.setAttribute('cy', b); foco.setAttribute('visibility', 'visible');
    forte.textContent = formatar(pontos[n].valor);
    pequeno.textContent = dataCurta(pontos[n].data);
    dica.hidden = false;
    dica.style.left = `${Math.max(46, Math.min(L - 46, a))}px`;
    dica.style.top = `${b > 70 ? b - 58 : b + 14}px`;
    atual = n;
  };
  const esconder = () => { dica.hidden = true; mira.setAttribute('visibility', 'hidden'); foco.setAttribute('visibility', 'hidden'); };
  let atual = pontos.length - 1;
  const achar = (ev) => {
    const px = ev.clientX - svg.getBoundingClientRect().left;
    mostrar(xy.reduce((melhor, [a], n) => (Math.abs(a - px) < Math.abs(xy[melhor][0] - px) ? n : melhor), 0));
  };
  svg.tabIndex = 0;
  svg.addEventListener('pointerdown', achar);
  svg.addEventListener('pointermove', achar);
  svg.addEventListener('pointerleave', esconder);
  svg.addEventListener('focus', () => mostrar(atual));
  svg.addEventListener('blur', esconder);
  svg.addEventListener('keydown', (ev) => {
    const passo = { ArrowLeft: -1, ArrowRight: 1 }[ev.key];
    if (passo) { ev.preventDefault(); mostrar(Math.max(0, Math.min(pontos.length - 1, atual + passo))); }
  });
  alvo.append(svg, dica);

  const tabela = document.createElement('details');
  tabela.className = 'g-tabela';
  const resumo = document.createElement('summary');
  resumo.textContent = 'Ver em tabela';
  const t = document.createElement('table');
  for (const p of [...pontos].reverse()) {
    const l = t.insertRow();
    l.insertCell().textContent = dataCurta(p.data);
    l.insertCell().textContent = formatar(p.valor);
  }
  tabela.append(resumo, t);
  alvo.append(tabela);
}
