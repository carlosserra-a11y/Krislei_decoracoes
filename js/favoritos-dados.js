// Lista de cenários favoritos (funções puras).

/** Marca ou desmarca um cenário, sem alterar a lista recebida. */
export function alternarFavorito(lista, id) {
  return lista.includes(id) ? lista.filter((item) => item !== id) : [...lista, id];
}

/** Descarta o que estiver corrompido, repetido ou que não existe mais no portfólio. */
export function limparFavoritos(bruto, validos) {
  if (!Array.isArray(bruto)) return [];
  const permitidos = new Set(validos);
  return [...new Set(bruto.filter((id) => permitidos.has(id)))];
}
