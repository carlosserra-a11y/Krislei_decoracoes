# Hero cinematográfico e interações na página inteira

Data: 07/12/2026. Decisão do cliente (Carlos): "Filme + vídeo no PC".

## Intenção
O topo deve parecer a abertura de um filme de festa e o resto da página deve reagir ao toque e à rolagem,
sempre levando ao WhatsApp. Mobile primeiro, leve, sem bugs.

## Fora de escopo (anti-metas)
- Nada que cubra o botão do WhatsApp ou o menu.
- Vídeo no celular (peso) e qualquer efeito com "reduzir movimento" ligado.
- Inventar fotos, vídeos, preços ou depoimentos: só material real da Krislei.

## Abordagens consideradas
1. Hero em cena com fotos + vídeo só no PC (escolhida): abertura com cortinas, barras de cinema e luz;
   vídeo real (neon "15", `assets/videos/video-02.mp4`) ao fundo só em tela grande, mouse e conexão boa.
2. Vídeo em todos os aparelhos: descartada (4 a 8 MB no celular).
3. Hero fixo com várias cenas empilhadas na rolagem: descartada (atrapalha a rolagem no celular).

## Desenho
- Abertura (CSS puro, ~2,4 s): cortinas de veludo abrem, barras de cinema recuam, luz de palco entra e o título
  aparece com desfoque. Liga por um script inline curto no `<head>` (1 vez por sessão, nunca com movimento reduzido,
  nunca com a página já rolada). Qualquer toque, tecla ou rolagem pula a abertura.
- Vinheta, grão de filme (só no PC) e luz que segue o mouse (só com mouse).
- Vídeo: carregado depois do `load`, só se `deveCarregarVideo` (largura ≥ 1024, mouse fino, sem economia de dados,
  conexão melhor que 3G). Pausa fora da tela e com a aba escondida.
- Rolagem: `--p` (0 a 1) no hero move texto, vitrine, vídeo e raios em velocidades diferentes.
- Página inteira: títulos e blocos se revelam ao rolar; cartões da galeria inclinam e brilham (só mouse);
  botões grandes são atraídos pelo mouse; balões da guirlanda e da chamada final estouram com confete;
  confete também no clique do WhatsApp; indicação de rolagem no topo (só PC alto).
- Tudo some com `prefers-reduced-motion`.

## Testes
Contas puras em `js/cinema-calculos.js` (progresso, decisão do vídeo, inclinação, atração, balão no ponto).
