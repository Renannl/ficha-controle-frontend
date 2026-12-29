import { useCallback, useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

function parseDados(gaveta) {
  if (!gaveta) return gaveta;
  if (typeof gaveta.dados === "string") {
    try {
      return { ...gaveta, dados: JSON.parse(gaveta.dados) || {} };
    } catch {
      return { ...gaveta, dados: {} };
    }
  }
  return { ...gaveta, dados: gaveta.dados || {} };
}

export function useGavetas(fichaId) {
  const [gavetas, setGavetas] = useState([]);
  const [erro, setErro] = useState("");

  const [carregadoPara, setCarregadoPara] = useState(null);
  const [buscando, setBuscando] = useState(false);

  const loading =
    buscando || (!!fichaId && String(carregadoPara) !== String(fichaId));

  const carregar = useCallback(async () => {
    if (!fichaId) return;
    setBuscando(true);
    setErro("");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/fichas/${fichaId}/gavetas`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Erro ao carregar gavetas");
      }

      const data = await res.json();
      const lista = Array.isArray(data) ? data.map(parseDados) : [];
      setGavetas(lista.sort((a, b) => Number(a.numero) - Number(b.numero)));
    } catch (err) {
      setErro(err.message);
      setGavetas([]);
    } finally {

      setCarregadoPara(fichaId);
      setBuscando(false);
    }
  }, [fichaId]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const carregado = !fichaId || String(carregadoPara) === String(fichaId);

  return { gavetas, loading, carregado, erro, recarregar: carregar };
}

export async function salvarGaveta(fichaId, gavetaId, payload) {
  const token = localStorage.getItem("token");
  const res = await fetch(
    `${API_URL}/fichas/${fichaId}/gavetas/${gavetaId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    },
  );

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Erro ao salvar gaveta");
  return parseDados(data);
}

const FOTOS_POR_LOTE = 4;

export function enderecoFotoGaveta(foto, { mini = false, impressao = false } = {}) {
  if (!foto) return "";

  if (!foto.url) return foto.dataUrl || foto.imagem || "";

  const parametros = new URLSearchParams();
  if (mini) parametros.set("t", "mini");
  else if (impressao) parametros.set("t", "print");
  const token = localStorage.getItem("token") || "";
  if (token) parametros.set("token", token);

  const consulta = parametros.toString();
  return consulta ? `${API_URL}${foto.url}?${consulta}` : `${API_URL}${foto.url}`;
}

export async function enviarFotosGaveta(fichaId, gavetaId, arquivos) {
  const token = localStorage.getItem("token");
  const lista = Array.from(arquivos || []);
  const fotos = [];
  const erros = [];

  let fichaFotografica = null;

  for (let i = 0; i < lista.length; i += FOTOS_POR_LOTE) {
    const form = new FormData();
    for (const arquivo of lista.slice(i, i + FOTOS_POR_LOTE)) {
      form.append("fotos", arquivo, arquivo.name || "foto.jpg");
    }

    const res = await fetch(
      `${API_URL}/fichas/${fichaId}/gavetas/${gavetaId}/fotos`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      },
    );

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Erro ao enviar as fotos");
    fotos.push(...(data.fotos || []));
    erros.push(...(data.erros || []));
    if (data.fichaFotografica) fichaFotografica = data.fichaFotografica;
  }

  return { fotos, erros, fichaFotografica };
}

export async function apagarFotoGaveta(fichaId, gavetaId, fotoId) {
  if (!fotoId) return false;
  const token = localStorage.getItem("token");
  const res = await fetch(
    `${API_URL}/fichas/${fichaId}/gavetas/${gavetaId}/fotos/${encodeURIComponent(fotoId)}`,
    { method: "DELETE", headers: { Authorization: `Bearer ${token}` } },
  );
  return res.ok;
}
