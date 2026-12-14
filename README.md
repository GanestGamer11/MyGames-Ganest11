# MyGames-Ganest11

Abra `index.html` diretamente no navegador. O catálogo e as capas funcionam offline, sem instalação ou servidor. As fontes personalizadas usam Google Fonts com alternativas do sistema.

## Atualizar o catálogo

Edite `data/games.js` e recarregue a página. Cada linha representa um registro. Para avaliar, substitua `"rating": null` por um inteiro, por exemplo `"rating": 9`.

- `id` deve ser único, inclusive para mapas, DLCs e partidas distintas.
- `status` aceita `zerado`, `gaveta` e `pendente`.
- `yearFinished` indica o ano do registro. Use `null` para pendentes.
- `genre` alimenta o filtro de categorias.
- Use `"coop": true` dentro de `meta` para jogos com modo cooperativo ou `"coop": "mod"` para partidas com mod cooperativo. Títulos com “co-op” ou “coop” também entram no filtro.
- `coverUrl` aponta para a imagem em `assets/covers/`. Prefira capas horizontais de 460 × 215.
- `meta` aceita `note` para observações, `duration` para tempo (como `"29h 56m"`) e `alias` para nomes alternativos. Pode ficar como `{}`.

A tecla `/` leva à busca. Clique na capa para ver os detalhes e pressione Esc para fechar. Os links antigos de `year.html` continuam aceitando filtros por ano e busca.

## Avaliar no navegador

1. Abra o index.html local no Chrome ou Edge. Se quiser começar pelos jogos novos, escolha **Zerados**, **2026** e **Sem nota**.
2. Clique em **Iniciar avaliações**. Em **Conectar games.js**, selecione a pasta **data** deste projeto e autorize a gravação. O navegador pode solicitar nova autorização ao reabrir a página.
3. Use os botões de nota ou digite um inteiro. Enter confirma e avança. Sair do campo confirma a nota, e Esc cancela a digitação. A escala aceita de 0 a 10 e a nota especial 11.
4. Use **Anterior** e **Próximo** para navegar. A fila mantém os jogos avaliados até você mudar os filtros ou sair da sessão. Para corrigir, escolha **Com nota** e pesquise pelo título. **Remover nota** volta a deixar a avaliação em branco.
5. Aguarde **Tudo salvo em data/games.js**. Sem permissão de gravação, use **Baixar games.js**, substitua o arquivo de mesmo nome na pasta data e recarregue. Rascunhos do navegador não são publicados.

O editor também aparece em localhost e 127.0.0.1. No GitHub Pages a página exibe apenas as avaliações publicadas no catálogo. Inclua o arquivo data/games.js atualizado ao publicar o projeto.
