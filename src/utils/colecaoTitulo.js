
export function baseDoInd(valor) {
  const texto = String(valor ?? "").trim();
  if (!texto) return "";
  return texto.split("-")[0].trim();
}

export function indDaColecao(colecao, fichas = []) {
  const direto = colecao?.numero_ind ?? colecao?.numeroInd;
  const base = baseDoInd(direto);
  if (base) return base;

  const lista = Array.isArray(fichas) ? fichas : [];
  const idColecao = colecao?.id;

  for (const ficha of lista) {
    const idFicha = ficha?.colecao_id;
    if (idColecao != null && idFicha != null && idFicha !== idColecao) continue;
    const doFicha = baseDoInd(ficha?.numeroInd ?? ficha?.dados?.numeroInd);
    if (doFicha) return doFicha;
  }

  return "";
}

export function etiquetaInd(colecao, fichas = []) {
  const base = indDaColecao(colecao, fichas);
  return base ? `IND${base}` : "";
}

export function tituloColecao(colecao, fichas = [], semNome = "Sem nome") {
  const nome = String(colecao?.cliente ?? "").trim() || semNome;
  const etiqueta = etiquetaInd(colecao, fichas);
  return etiqueta ? `${nome} - ${etiqueta}` : nome;
}

export function colecaoCombinaComBusca(colecao, fichas, termo) {
  const alvo = String(termo ?? "")
    .trim()
    .toLowerCase();
  if (!alvo) return true;

  const base = indDaColecao(colecao, fichas).toLowerCase();
  const campos = [
    colecao?.cliente,
    colecao?.descricao,
    base,
    base ? `ind${base}` : "",
  ];

  return campos.some((campo) =>
    String(campo ?? "")
      .toLowerCase()
      .includes(alvo),
  );
}

export function partesTituloColecao(colecao, fichas = [], semNome = "Sem nome") {
  return {
    nome: String(colecao?.cliente ?? "").trim() || semNome,
    etiqueta: etiquetaInd(colecao, fichas),
  };
}
