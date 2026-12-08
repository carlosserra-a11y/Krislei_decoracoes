# Krislei Decorações — landing page

Landing page de **aluguel de decorações para festas** (aniversário, chá de bebê, 15 anos e mais) da cliente Krislei.

O objetivo da página é um só: **levar a pessoa a chamar a Krislei no WhatsApp**. O número aparece sempre na tela: no topo, no botão verde fixo no canto (celular e computador) e nos botões de ação.

Site 100% estático (HTML + CSS + JavaScript, **sem build**), pensado primeiro para o celular.

## O que a página tem

1. **O palco (topo):** carrossel 3D das fotos reais em formato de arco. Arraste para girar; a cor do palco muda com a festa da frente.
   **Abertura de filme:** cortinas, barras de cinema e luz de palco (uma vez por sessão; qualquer toque pula; nunca com "reduzir movimento"). No computador, com mouse e boa conexão, o vídeo real do neon "15" roda ao fundo (`assets/videos/video-02.mp4`); no celular o vídeo nem é baixado.
   **Festa viva (topo e página inteira):** balões flutuando com carinha, festão de bandeirinhas balançando, brilhos, confete e aurora de cores atrás do palco; o mouse move as camadas com profundidade e deixa um rastro de estrelas. Cada seção tem o seu fundo animado (balões, bolhas, corações, confete, estrelas). Tudo é CSS/SVG leve: pausa fora da tela, usa menos peças no celular e fica parado com "reduzir movimento" (`js/cena.js`, `js/cena-calculos.js`, `css/cena.css`).
   **Interações:** títulos e blocos se revelam ao rolar, cartões da galeria inclinam com o mouse, botões grandes são atraídos pelo mouse e os balões do topo e da chamada final estouram com confete.
2. **Cenários:** galeria com filtros, visualizador de fotos e vídeos (setas, teclado e deslizar) e botão "Quero um assim".
3. **Favoritos:** o coração guarda os cenários neste aparelho e manda a lista pronta pelo WhatsApp.
4. **Estúdio 3D:** assistente de 4 passos que liga e desliga peças do cenário ao vivo; o pedido sai pronto pelo WhatsApp (sem preços).
5. **História** da Krislei (recolhível), **como funciona + dúvidas** e **chamada final** com a pergunta da data.

**Contato sempre à mão:** o botão verde é um link direto: abre o WhatsApp com uma **mensagem pronta que muda conforme a seção** em que a pessoa está (textos em `js/whatsapp.js`, `POR_SECAO`). No celular, uma barra de navegação acompanha o botão.

**Leveza:** o 3D (Three.js) só é baixado quando a pessoa chega perto do estúdio. Com "reduzir movimento" ou sem WebGL, entram versões paradas.

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `index.html` | A página |
| `css/` | `base.css` (cores, tipografia, botões), `hero.css`, `portfolio.css`, `secoes.css`, `estudio.css`, `contato.css` |
| `js/config.js` | **O único arquivo para editar na hora de publicar** (WhatsApp, cidade, Instagram, peças, ocasiões) |
| `js/dados.js`, `js/portfolio-dados.js` | Temas (cores), fotos e itens do portfólio |
| `js/whatsapp.js` | Mensagens e links do WhatsApp (funções puras, testadas) |
| `js/cena.js`, `cena-calculos.js`, `css/cena.css` | A "festa viva": balões, festão, brilhos, confete e fundos animados das seções (posições sorteadas com semente fixa, testadas) |
| `js/cinema.js`, `interacoes.js`, `giro.js`, `favoritos.js`, `contato.js`, `parallax.js` | Carrossel, favoritos, botão do WhatsApp com mensagem pronta e efeitos de rolagem (as contas ficam em arquivos `*-calculos.js` e `*-dados.js`, testados) |
| `js/estudio3d.js`, `estudio-modelos.js`, `estudio-texturas.js` | Palco 3D: câmera e giro, peças e texturas desenhadas por código |
| `assets/fotos`, `assets/videos` | Mídias originais da cliente |
| `assets/otimizado` | Fotos em WebP (480 px, 960 px e tamanho original) |
| `assets/logo` | Logotipo **provisório** e favicon |
| `tools/` | Scripts de mídia (`otimizar-midia.mjs`, `gerar-og.mjs`) |
| `tests/` | Testes das mensagens, do portfólio e das interações |
| [`PROMPT-LANDING-PAGE.md`](PROMPT-LANDING-PAGE.md) | O prompt da primeira versão (a página evoluiu depois dele) |

## Rodar localmente

Módulos ES não funcionam abrindo o arquivo direto; use um servidor:

```powershell
python -m http.server 5173
```

Depois abra `http://127.0.0.1:5173/`.

## Testes

```powershell
node --test tests/*.test.mjs
```

## Colocar uma foto nova no portfólio

1. Salve em `assets/fotos/` com um prefixo numérico novo (ex.: `11-tema.jpeg`) e rode os comandos abaixo.
2. Cadastre largura, altura e descrição em `js/dados.js` (`FOTOS`) e o item em `js/portfolio-dados.js`.

```powershell
cd tools
npm install
node otimizar-midia.mjs
node gerar-og.mjs
```

## O que falta confirmar com a cliente

Nada disso foi inventado: tudo fica em `js/config.js` e a página não mostra o que estiver vazio.

- [x] **WhatsApp:** **(48) 98869-0917**. Para trocar: `whatsapp` e `whatsappExibicao` em `js/config.js` e o mesmo número no `index.html` (busque por `5548988690917` e `98869-0917`).
- [ ] Nome comercial exato e grafia de "Krislei"
- [x] Região atendida: Grande Florianópolis (SC), confirmada em 07/12/2026
- [ ] Instagram e horário de atendimento
- [ ] Logotipo oficial (hoje o site usa um logotipo provisório em `assets/logo/`)
- [x] A Krislei **não oferece pista de LED** (`secoes.pistaLed: false`)
- [ ] A **entrega**, a **montagem** e a **retirada** fazem parte do serviço? (`servicos.*`)
- [ ] Quais ocasiões ela atende e quais peças ela realmente aluga (`ocasioes` e `pecas`)
- [ ] Respostas das perguntas frequentes
- [ ] Logotipo oficial (a página usa um logotipo tipográfico provisório)

## Publicação (Vercel)

Site no ar: **https://krislei-decoracoes.vercel.app/** (projeto `krislei-decoracoes`).

O projeto está **ligado a este repositório**: cada `push` no `main` publica o site automaticamente. A conexão fica em **Vercel → projeto → Settings → Git**.

O `.vercelignore` deixa `tools/`, `tests/` e os arquivos `.md` fora do site. Todos os caminhos são relativos. Ao mudar CSS, aumente o `?v=` dos links no `index.html` para furar o cache.
