// Funções PURAS (sem DOM) que montam as mensagens e os links do WhatsApp.
// Testadas em tests/whatsapp.test.mjs.

export function soDigitos(valor) {
  return String(valor ?? '').replace(/\D/g, '');
}

/** O número é válido se não tiver "X" de placeholder e tiver 12–13 dígitos (55 + DDD + 8/9 dígitos). */
export function numeroConfigurado(numero) {
  const bruto = String(numero ?? '');
  if (/x/i.test(bruto)) return false;
  const tamanho = soDigitos(bruto).length;
  return tamanho === 12 || tamanho === 13;
}

export function montarUrl(numero, mensagem = '') {
  const texto = encodeURIComponent(String(mensagem));
  return `https://wa.me/${soDigitos(numero)}?text=${texto}`;
}

export function montarTel(numero) {
  return `tel:+${soDigitos(numero)}`;
}

/** '2026-12-05' -> '05/12/2026'. Devolve '' se a data não existir. */
export function formatarDataBR(iso) {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? ''));
  if (!partes) return '';
  const [, ano, mes, dia] = partes;
  const data = new Date(Number(ano), Number(mes) - 1, Number(dia));
  const existe =
    data.getFullYear() === Number(ano) && data.getMonth() === Number(mes) - 1 && data.getDate() === Number(dia);
  return existe ? `${dia}/${mes}/${ano}` : '';
}

export function hojeISO(agora = new Date()) {
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

/** true se a data (ISO) for anterior a hoje. */
export function dataPassada(iso, agora = new Date()) {
  return Boolean(formatarDataBR(iso)) && iso < hojeISO(agora);
}

/** A data só entra em mensagens se estiver completa, existir e não for passada. */
export function dataUtil(iso, agora = new Date()) {
  if (!formatarDataBR(iso) || Number(String(iso).slice(0, 4)) < 2000) return '';
  return dataPassada(iso, agora) ? '' : iso;
}

export function mensagemFavoritos(titulos = []) {
  if (!titulos.length) return mensagemGeral();
  const lista = titulos.map((titulo) => `• ${titulo}`).join('\n');
  return `Olá, Krislei! Separei os cenários de que mais gostei no seu site:\n${lista}\nPode me passar um orçamento?`;
}

const ABERTURA = 'Olá, Krislei! Vim pelo seu site';

/** Textos prontos do botão do WhatsApp, conforme a seção em que a pessoa está (sem inventar preço ou prazo). */
const POR_SECAO = Object.freeze({
  topo: `${ABERTURA} e quero o orçamento do aluguel de decorações para a minha festa. 🎈`,
  cenarios: `${ABERTURA} e gostei dos seus cenários. Quero algo parecido para a minha festa. 🎈`,
  monte: `${ABERTURA} e montei o cenário da minha festa no estúdio. Pode me ajudar a deixar igual? 🎈`,
  historia: `${ABERTURA} e adorei a sua história. Quero conversar sobre a decoração da minha festa. 🎈`,
  duvidas: `${ABERTURA} e tenho uma dúvida sobre o aluguel de decorações. Pode me ajudar? 🎈`,
  contato: `${ABERTURA} e quero saber se você atende a minha região e tem a minha data livre. 🎈`,
});

export function mensagemGeral(secao) {
  return POR_SECAO[secao] ?? POR_SECAO.topo;
}

export function mensagemTema({ tema, ocasiao } = {}) {
  const nome = tema ? `*${tema}*` : 'um dos temas';
  const extra = ocasiao ? ` (ocasião: ${ocasiao})` : '';
  return `Olá, Krislei! Me interessei pelo tema ${nome}${extra}. Podemos conversar?`;
}

export function mensagemData({ data, ocasiao, convidados } = {}) {
  const dataBR = formatarDataBR(data);
  const dia = dataBR ? `no dia *${dataBR}*` : 'para a minha festa';
  const detalhes = [];
  if (ocasiao) detalhes.push(`ocasião: ${ocasiao}`);
  if (convidados) detalhes.push(`cerca de ${convidados} convidados`);
  const extra = detalhes.length ? ` (${detalhes.join(', ')})` : '';
  return `Olá, Krislei! Quero saber se você tem disponibilidade ${dia}${extra}.`;
}

export function mensagemCenario(titulo) {
  return `Olá, Krislei! Vi o cenário *${titulo}* no seu site e quero algo parecido. Podemos conversar?`;
}

export function mensagemOcasiao(ocasiao) {
  return ocasiao ? `Olá, Krislei! Quero uma decoração para *${ocasiao}*. Pode me ajudar?` : mensagemGeral();
}

/** Texto para o visitante mandar a página para a família (sem número: ele escolhe o contato). */
export function mensagemCompartilhar({ url, tema } = {}) {
  const clima = tema ? ` (clima ${tema})` : '';
  return `Olha o cenário que montei para a festa${clima}: ${url}`;
}

export function urlCompartilhar(texto) {
  return `https://wa.me/?text=${encodeURIComponent(String(texto))}`;
}

/**
 * Resumo do assistente "Monte o seu cenário".
 * estado = { ocasiao, numero, tema, pecas: string[], data, convidados }
 */
export function mensagemAssistente(estado = {}) {
  const { ocasiao, numero, tema, pecas = [], data, convidados } = estado;
  const linhas = ['Olá, Krislei! Montei o meu cenário no site:'];
  if (ocasiao) linhas.push(`• Ocasião: ${ocasiao}${numero ? ` (número ${numero})` : ''}`);
  if (tema) linhas.push(`• Clima: ${tema}`);
  if (pecas.length) linhas.push(`• Peças: ${pecas.join(', ')}`);
  const dataBR = formatarDataBR(data);
  linhas.push(`• Data: ${dataBR || 'ainda vou definir'}`);
  if (convidados) linhas.push(`• Convidados: cerca de ${convidados}`);
  linhas.push('Pode me passar um orçamento?');
  return linhas.join('\n');
}

/** Valida o pedido do assistente. Devolve { ok, erros }. */
export function validarPedido(estado = {}, agora = new Date()) {
  const erros = [];
  if (!estado.ocasiao) erros.push('Escolha a ocasião da festa.');
  if (estado.data) {
    if (!formatarDataBR(estado.data)) erros.push('A data informada não existe.');
    else if (dataPassada(estado.data, agora)) erros.push('Escolha uma data a partir de hoje.');
  }
  const convidados = Number(estado.convidados);
  if (estado.convidados !== undefined && (!Number.isFinite(convidados) || convidados < 1 || convidados > 1000)) {
    erros.push('Informe uma quantidade de convidados válida.');
  }
  return { ok: erros.length === 0, erros };
}
