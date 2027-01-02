// Conteúdo fixo do app: exercícios, plano de corrida, cardápio e frases.

// Aparece em Evolução. Deve ser igual ao número em sw.js.
export const VERSAO = 3;

// unidade: 'kg' | 'kg cada' (por halter) | 's' (segundos) | 'reps' (por lado)
// passo: menor aumento sugerido | inicio: ponto de partida leve | teto: limite para tempo/reps
// Exercícios que saíram dos treinos continuam aqui para o histórico não se perder.
export const EXERCICIOS = {
  legpress: {
    nome: 'Leg press', descanso: 90, unidade: 'kg', passo: 2.5, inicio: 20, maquina: true,
    como: ['Costas e quadril bem encostados, pés na largura dos ombros.', 'Desça devagar até perto de 90° nos joelhos.', 'Empurre com o pé inteiro, sem travar os joelhos no fim.'],
    cuidado: 'Não deixe o quadril descolar do encosto nem os joelhos caírem para dentro.',
  },
  goblet: {
    nome: 'Agachamento goblet', descanso: 90, unidade: 'kg', passo: 1, inicio: 4,
    como: ['Segure um halter em pé, junto ao peito.', 'Sente para trás e para baixo, com o peito aberto.', 'Suba empurrando o chão com o pé inteiro.'],
    cuidado: 'Joelhos na direção dos pés e calcanhares no chão.',
  },
  extensora: {
    nome: 'Cadeira extensora', descanso: 60, unidade: 'kg', passo: 2.5, inicio: 10, maquina: true,
    como: ['Ajuste o encosto para o joelho ficar na linha do eixo da máquina.', 'Apoie o rolo logo acima do pé.', 'Estenda as pernas, segure 1 segundo e desça devagar.'],
    cuidado: 'Não dê tranco para subir o peso.',
  },
  flexora: {
    nome: 'Mesa flexora', descanso: 60, unidade: 'kg', passo: 2.5, inicio: 10, maquina: true,
    como: ['Deite de barriga para baixo, com os joelhos logo fora do banco.', 'Puxe os calcanhares em direção ao bumbum.', 'Volte devagar, sem soltar o peso.'],
    cuidado: 'Mantenha o quadril encostado no banco.',
  },
  pelvica: {
    nome: 'Elevação pélvica', descanso: 90, unidade: 'kg', passo: 2.5, inicio: 0,
    como: ['Apoie as costas no banco (ou no chão) e os pés firmes na largura do quadril.', 'Suba o quadril até alinhar joelhos, quadril e ombros.', 'Aperte o glúteo por 1 segundo e desça devagar.'],
    cuidado: 'Suba com o glúteo, sem arquear a lombar.',
  },
  panturrilha: {
    nome: 'Panturrilha em pé', descanso: 60, unidade: 'kg', passo: 2.5, inicio: 0,
    como: ['Apoie a ponta dos pés, com o corpo reto.', 'Suba o máximo que conseguir e segure 1 segundo.', 'Desça devagar até sentir alongar.'],
    cuidado: 'Segure em um apoio para se equilibrar.',
  },
  puxada: {
    nome: 'Puxada frontal', descanso: 90, unidade: 'kg', passo: 2.5, inicio: 15, maquina: true,
    como: ['Prenda as coxas no apoio e segure a barra um pouco além dos ombros.', 'Puxe até perto do peito, levando os cotovelos para baixo.', 'Suba devagar até esticar os braços.'],
    cuidado: 'Não puxe atrás da nuca nem balance o tronco.',
  },
  puxadatriangulo: {
    nome: 'Puxada com triângulo', descanso: 90, unidade: 'kg', passo: 2.5, inicio: 15, maquina: true,
    como: ['Prenda as coxas no apoio e segure o triângulo, com as palmas viradas uma para a outra.', 'Puxe até perto do peito, com os cotovelos rentes ao corpo.', 'Suba devagar até esticar os braços.'],
    cuidado: 'Comece o movimento baixando os ombros, sem balançar o tronco.',
  },
  pulldown: {
    nome: 'Pulldown na polia', descanso: 60, unidade: 'kg', passo: 2.5, inicio: 5, maquina: true,
    como: ['Em pé, de frente para a polia alta, com os braços quase esticados.', 'Leve a barra ou a corda até as coxas, fazendo força com as costas.', 'Volte devagar até a altura dos olhos.'],
    cuidado: 'Os cotovelos quase não dobram. Se dobrarem, vira exercício de tríceps.',
  },
  remadabaixa: {
    nome: 'Remada baixa', descanso: 90, unidade: 'kg', passo: 2.5, inicio: 10, maquina: true,
    como: ['Sente com a coluna reta e os joelhos levemente dobrados.', 'Puxe em direção ao umbigo, juntando as escápulas.', 'Volte devagar, sem curvar as costas.'],
    cuidado: 'O tronco quase não se mexe.',
  },
  supinomaquina: {
    nome: 'Supino máquina', descanso: 90, unidade: 'kg', passo: 2.5, inicio: 5, maquina: true,
    como: ['Ajuste o banco para as mãos ficarem na altura do meio do peito.', 'Empurre para a frente com as costas encostadas.', 'Volte devagar até sentir o peito alongar.'],
    cuidado: 'Ombros para baixo, longe das orelhas.',
  },
  desenvolvimento: {
    nome: 'Desenvolvimento com halteres', descanso: 90, unidade: 'kg cada', passo: 1, inicio: 2,
    como: ['Sente com as costas apoiadas e os halteres na altura das orelhas.', 'Empurre para cima sem bater um halter no outro.', 'Desça devagar até a altura das orelhas.'],
    cuidado: 'Barriga firme, sem arquear a lombar.',
  },
  rosca: {
    nome: 'Rosca direta', descanso: 60, unidade: 'kg', passo: 1, inicio: 5,
    como: ['Em pé, segure a barra com as palmas para a frente.', 'Dobre os cotovelos, trazendo o peso até perto dos ombros.', 'Desça devagar até quase esticar os braços.'],
    cuidado: 'Cotovelos parados ao lado do corpo, sem embalo.',
  },
  martelo: {
    nome: 'Rosca martelo', descanso: 60, unidade: 'kg cada', passo: 1, inicio: 2,
    como: ['Em pé, um halter em cada mão, com as palmas viradas para o corpo.', 'Dobre os cotovelos e suba os halteres sem girar os punhos.', 'Desça devagar até esticar os braços.'],
    cuidado: 'Cotovelos colados ao corpo, sem embalo.',
  },
  triceps: {
    nome: 'Tríceps na polia', descanso: 60, unidade: 'kg', passo: 2.5, inicio: 5, maquina: true,
    como: ['De frente para a polia, cotovelos colados ao corpo.', 'Empurre para baixo até esticar os braços.', 'Volte devagar até perto de 90°.'],
    cuidado: 'Só o antebraço se mexe.',
  },
  prancha: {
    nome: 'Prancha', descanso: 60, unidade: 's', passo: 5, inicio: 20, teto: 60,
    como: ['Apoie os antebraços, com os cotovelos embaixo dos ombros.', 'Deixe o corpo reto, da cabeça aos calcanhares.', 'Contraia barriga e glúteo e continue respirando.'],
    cuidado: 'Se o quadril cair ou a lombar doer, pare ou apoie os joelhos.',
  },
  stiff: {
    nome: 'Stiff com halteres', descanso: 90, unidade: 'kg cada', passo: 1, inicio: 4,
    como: ['Em pé, joelhos levemente dobrados e halteres na frente das coxas.', 'Leve o quadril para trás, com os halteres rentes às pernas.', 'Suba apertando o glúteo.'],
    cuidado: 'Coluna reta o tempo todo. Desça só até onde conseguir mantê-la.',
  },
  afundo: {
    nome: 'Afundo', descanso: 90, unidade: 'kg cada', passo: 1, inicio: 0, porLado: 'cada perna',
    como: ['Dê um passo à frente e mantenha o tronco reto.', 'Desça até os dois joelhos ficarem perto de 90°.', 'Suba empurrando com o pé da frente.'],
    cuidado: 'Comece sem peso e perto de um apoio.',
  },
  abdutora: {
    nome: 'Cadeira abdutora', descanso: 60, unidade: 'kg', passo: 2.5, inicio: 15, maquina: true,
    como: ['Sente com as costas apoiadas e os joelhos nas almofadas.', 'Abra as pernas até onde for confortável e segure 1 segundo.', 'Feche devagar, sem deixar o peso bater.'],
    cuidado: 'Tronco parado, sem embalo.',
  },
  supinoinclinado: {
    nome: 'Supino inclinado com halteres', descanso: 90, unidade: 'kg cada', passo: 1, inicio: 3,
    como: ['Deixe o banco em cerca de 30° e os pés firmes no chão.', 'Empurre os halteres para cima, na linha do peito.', 'Desça devagar até sentir o peito alongar.'],
    cuidado: 'Punhos retos e escápulas apoiadas no banco.',
  },
  remadaunilateral: {
    nome: 'Remada unilateral', descanso: 60, unidade: 'kg', passo: 1, inicio: 4, porLado: 'cada braço',
    como: ['Apoie um joelho e a mão do mesmo lado no banco.', 'Puxe o halter em direção ao quadril.', 'Desça devagar até esticar o braço.'],
    cuidado: 'Costas retas, sem girar o tronco.',
  },
  deadbug: {
    nome: 'Dead bug', descanso: 60, unidade: 'reps', passo: 2, inicio: 6, teto: 12, porLado: 'cada lado',
    como: ['Deite de costas, braços para cima e joelhos a 90°.', 'Estique um braço e a perna oposta, bem devagar.', 'Volte e troque o lado.'],
    cuidado: 'A lombar fica encostada no chão o tempo todo.',
  },
};

export const TREINOS = {
  A: { nome: 'Musculação A', foco: 'Pernas e glúteos', tipo: 'forca', exercicios: ['legpress', 'goblet', 'extensora', 'flexora', 'pelvica', 'panturrilha'] },
  B: { nome: 'Musculação B', foco: 'Costas e braços', tipo: 'forca', exercicios: ['puxada', 'remadabaixa', 'pulldown', 'rosca', 'martelo', 'triceps', 'prancha'] },
  C: { nome: 'Musculação C', foco: 'Pernas, costas e braços', tipo: 'forca', exercicios: ['stiff', 'afundo', 'abdutora', 'puxadatriangulo', 'remadaunilateral', 'supinomaquina', 'deadbug'] },
  R1: { nome: 'Corrida 1', foco: 'Caminhada e trote', tipo: 'corrida' },
  R2: { nome: 'Corrida 2', foco: 'Caminhada e trote', tipo: 'corrida' },
};

export const SERIES = 3;

// 0 = domingo ... 6 = sábado
export const AGENDA_PADRAO = { 0: null, 1: 'A', 2: 'R1', 3: 'B', 4: 'R2', 5: 'C', 6: null };
export const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

// Cada treino: [repetições, minutos de trote, minutos de caminhada]
export const PLANO_CORRIDA = [
  { R1: [8, 1, 2], R2: [8, 1, 2] },
  { R1: [8, 1.5, 2], R2: [8, 1.5, 2] },
  { R1: [7, 2, 2], R2: [8, 2, 2] },
  { R1: [6, 3, 2], R2: [7, 3, 2] },
  { R1: [5, 4, 2], R2: [5, 5, 2] },
  { R1: [4, 6, 2], R2: [4, 7, 2] },
  { R1: [3, 9, 2], R2: [3, 10, 2] },
  { R1: [2, 14, 2], R2: [2, 16, 2] },
  { R1: [1, 25, 0], R2: [2, 18, 2] },
  { R1: [1, 20, 0], R2: 'final' },
];

export const COMO_FOI = {
  facil: 'Fácil',
  medida: 'Na medida',
  dificil: 'Difícil',
  nao: 'Não completei',
};
export const SENTIR = { otima: 'Ótima', bem: 'Bem', cansada: 'Cansada', dificil: 'Muito difícil' };

export const FRASES = [
  'Um treino de cada vez. Você está construindo sua força.',
  'Devagar também é progresso.',
  'Seu único compromisso hoje é aparecer.',
  'Capriche na execução. A carga vem depois.',
  'Comer bem também faz parte do treino.',
  'Cada trote te deixa mais perto dos 5 km.',
  'Descansar é quando o músculo cresce.',
  'Você já começou, e essa é a parte mais difícil.',
  'Constância vale mais que perfeição.',
  'Hoje mais forte que ontem.',
];

// ---------- Hidratação ----------
// Base de 35 ml por kg, mais um reforço nos dias de treino
export const AGUA = { porKg: 35, extraForca: 300, extraCorrida: 500, copos: [[200, 'Copo'], [300, 'Copo grande'], [500, 'Garrafinha']] };

// ---------- Cardápio ----------
export const GRUPOS_LISTA = { fruta: 'Frutas', legume: 'Legumes', salada: 'Saladas e verduras', extra: 'Extras' };

export const LISTA_ALIMENTOS = {
  fruta: [
    ['banana', 'Banana', '1 unidade'], ['maca', 'Maçã', '1 unidade'], ['mamao', 'Mamão', '1 fatia'], ['morango', 'Morango', '1 xícara'],
    ['uva', 'Uva', '1 cacho pequeno'], ['manga', 'Manga', '1/2 unidade'], ['laranja', 'Laranja', '1 unidade'], ['tangerina', 'Tangerina', '1 unidade'],
    ['pera', 'Pera', '1 unidade'], ['melancia', 'Melancia', '1 fatia'], ['melao', 'Melão', '1 fatia'], ['abacaxi', 'Abacaxi', '1 fatia'],
    ['kiwi', 'Kiwi', '1 unidade'], ['abacate', 'Abacate', '3 colheres de sopa'],
  ],
  legume: [
    ['cenoura', 'Cenoura', '3 colheres de sopa'], ['batatadoce', 'Batata-doce', '1 fatia grossa'], ['brocolis', 'Brócolis', '3 ramos'], ['abobrinha', 'Abobrinha', '3 colheres de sopa'],
    ['chuchu', 'Chuchu', '3 colheres de sopa'], ['vagem', 'Vagem', '3 colheres de sopa'], ['beterraba', 'Beterraba', '3 fatias'], ['abobora', 'Abóbora', '2 colheres de sopa'],
    ['milho', 'Milho', '2 colheres de sopa'], ['ervilha', 'Ervilha', '2 colheres de sopa'], ['couveflor', 'Couve-flor', '3 ramos'], ['berinjela', 'Berinjela', '2 colheres de sopa'],
  ],
  salada: [
    ['alface', 'Alface', '4 folhas'], ['tomate', 'Tomate', '3 fatias'], ['pepino', 'Pepino', '5 fatias'], ['rucula', 'Rúcula', '1 punhado'],
    ['couve', 'Couve', '2 colheres de sopa'], ['repolho', 'Repolho', '2 colheres de sopa'], ['espinafre', 'Espinafre', '2 colheres de sopa'], ['agriao', 'Agrião', '1 punhado'],
  ],
  extra: [
    ['feijao', 'Feijão', '1 concha'], ['aveia', 'Aveia', '2 colheres de sopa'], ['granola', 'Granola', '2 colheres de sopa'],
    ['pastaamendoim', 'Pasta de amendoim', '1 colher de sopa'], ['mel', 'Mel', '1 colher de chá'], ['achocolatado', 'Achocolatado', '1 colher de sopa'],
  ],
};

// Equivalências usadas no botão "trocar"
export const TROCAS = {
  proteina: ['Frango grelhado (1 filé pequeno, 90 g)', 'Frango desfiado (3 colheres de sopa)', 'Bife pequeno (90 g)', 'Carne moída refogada (3 colheres de sopa)', 'Carne em cubos (90 g)', 'Omelete de 2 ovos'],
  carbo: ['Arroz (6 colheres de sopa)', 'Macarrão (2 pegadores cheios)', 'Purê de batata (5 colheres de sopa)', 'Batata assada ou cozida (2 médias)'],
  pao: ['Pão de forma (2 fatias)', 'Pão francês (1 unidade)', 'Torrada (4 unidades)'],
  ovo: ['Ovos mexidos (2 unidades)', 'Ovos cozidos (2 unidades)', 'Omelete de 2 ovos', 'Frango desfiado (3 colheres de sopa)'],
  lacteo: ['Leite integral (1 copo de 250 ml)', 'Iogurte com proteína (1 pote)', 'Queijo (2 fatias)'],
};

const i = (g, t) => ({ g, t });
const livre = (t) => ({ t });
const s = (slot, so) => (so ? { slot, so } : { slot }); // só entra se houver item marcado
const [frango, desfiado, bife, moida, cubos, omelete] = TROCAS.proteina;
const [arroz, macarrao, pure, batata] = TROCAS.carbo;
const [forma, frances] = TROCAS.pao;
const [mexidos, cozidos, omelete2] = TROCAS.ovo;
const [leite, iogurte, queijo] = TROCAS.lacteo;
const manteiga = 'Manteiga ou requeijão (1 colher de sopa rasa)';
const azeite = 'Azeite ou manteiga (1 colher de sopa)';

export const REFEICOES = [
  { id: 'cafe', nome: 'Café da manhã', corrida: '+ 1 fatia de pão',
    opcoes: [
      [i('ovo', mexidos), i('pao', forma), i('lacteo', leite), s('fruta')],
      [i('pao', frances), i('lacteo', queijo), i('lacteo', iogurte), s('fruta')],
      [i('ovo', omelete2), i('pao', frances), i('lacteo', leite), s('fruta')],
    ] },
  { id: 'lanche1', nome: 'Lanche da manhã',
    opcoes: [
      [i('lacteo', iogurte), i('pao', 'Torrada (4 unidades)'), s('fruta'), s('extra', ['aveia', 'granola', 'mel'])],
      [i('pao', forma), i('lacteo', queijo), s('fruta')],
      [i('ovo', cozidos), i('pao', forma)],
    ] },
  { id: 'almoco', nome: 'Almoço', corrida: '+ 2 colheres de arroz, macarrão ou batata',
    opcoes: [
      [i('carbo', arroz), i('proteina', frango), livre(azeite), s('extra', ['feijao']), s('legume'), s('salada')],
      [i('carbo', macarrao), i('proteina', moida), livre('Queijo ralado (2 colheres de sopa)'), livre(azeite), s('legume'), s('salada')],
      [i('carbo', pure), i('proteina', bife), livre('Arroz (3 colheres de sopa)'), livre(azeite), s('extra', ['feijao']), s('legume'), s('salada')],
    ] },
  { id: 'lanche2', nome: 'Lanche da tarde', corrida: '+ 1 pão ou 1 copo de leite',
    opcoes: [
      [i('pao', forma), livre(manteiga), i('lacteo', leite), s('fruta')],
      [i('lacteo', iogurte), i('pao', frances), livre(manteiga), s('fruta')],
      [livre('Leite batido com iogurte (1 copo grande)'), i('pao', forma), livre(manteiga), s('fruta'), s('extra', ['aveia', 'pastaamendoim', 'achocolatado'])],
    ] },
  { id: 'jantar', nome: 'Jantar', corrida: '+ 2 colheres de arroz, macarrão ou batata',
    opcoes: [
      [i('carbo', arroz), i('proteina', cubos), livre(azeite), s('extra', ['feijao']), s('legume'), s('salada')],
      [i('carbo', macarrao), i('proteina', desfiado), livre('Queijo ralado (2 colheres de sopa)'), livre(azeite), s('legume')],
      [i('carbo', batata), i('proteina', omelete), livre('Arroz (3 colheres de sopa)'), livre(azeite), s('legume'), s('salada')],
    ] },
  { id: 'ceia', nome: 'Ceia',
    opcoes: [
      [i('lacteo', leite), i('pao', 'Torrada (4 unidades)'), s('extra', ['achocolatado', 'mel'])],
      [i('lacteo', iogurte), i('pao', 'Torrada (4 unidades)'), s('fruta')],
      [livre('Queijo quente (1 fatia de pão e 2 de queijo)'), s('fruta')],
    ] },
];
