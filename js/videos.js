// Vídeos em português encontrados na busca. `ok: true` = link, título e imagens conferidos no YouTube em 30/12/2026.
// Sem `ok`, o app abre a busca do YouTube com o nome do exercício.
export const VIDEOS = {
  legpress: { id: 'EAibOhu4lAI', ok: true }, goblet: { id: '77YOG860pnU', ok: true }, extensora: { id: 'pJZXbaF-MCM', ok: true }, flexora: { id: '8Nat6GRiEoc', ok: true },
  pelvica: { id: 'np35bxrQqRI', ok: true }, panturrilha: { id: 'IC9sJ-k_rGo', ok: true }, puxada: { id: 'BOW9my4J_ek', ok: true }, remadabaixa: { id: 'iEiJJndD7cA', ok: true },
  supinomaquina: { id: '_xHAZ0z1BZA', ok: true }, desenvolvimento: { id: 'IDOZyXHq7aI', ok: true }, rosca: { id: 'Et1wgGMGW8w', ok: true }, triceps: { id: 'LlJV9owrwX4', ok: true },
  prancha: { id: '9dn5Fb3cSoE', ok: true }, stiff: { id: '601YoPL6y6E', ok: true }, afundo: { id: 'mKRq_p3hQr4', ok: true }, abdutora: { id: '50qHGus1TZk', ok: true },
  puxadatriangulo: { id: 'uAnrJBnxrZ0', ok: true }, pulldown: { id: '7XprSYwflfw', ok: true }, martelo: { id: 'UZCzZJ0_2jg', ok: true },
  supinoinclinado: { id: 'G-i3jMIbDmo', ok: true }, remadaunilateral: { id: 'LhLDYH-ExbE', ok: true }, deadbug: { id: 'cejjzAHd4B8', ok: true },
};

export function linkVideo(exId, nome) {
  const v = VIDEOS[exId];
  if (v?.ok) return { url: `https://www.youtube.com/watch?v=${v.id}`, busca: false };
  return { url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${nome} como fazer execução correta`)}`, busca: true };
}
