# Meus Treinos 🎀

App pessoal de treinos, cardápio e evolução. É um site estático, sem servidor: os registros ficam só no navegador do celular.

- **Conteúdo** (exercícios, corrida, água, cardápio, frases): `js/conteudo.js`
- **Vídeos:** `js/videos.js`
- **Regras** (dicas de carga, ritmo de peso, corrida): `js/regras.js`
- **Cores e visual:** `css/estilo.css`

Ao publicar uma mudança, aumente o número em `VERSAO`, nos arquivos `sw.js` e `js/conteudo.js`, para os celulares baixarem a versão nova.

Abrir no computador: `python3 -m http.server` nesta pasta. Testes: `node --test testes/*.mjs`.

Fontes Nunito e Quicksand, com licença SIL OFL (em `fonts/`).
