import { useEffect, useState } from "react";
import { INSTRUMENTOS_TAF } from "./fichaTemplate";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
const CHAVE_CACHE = "fichas:taf-instrumentos";

function ordenar(lista) {
  return [...lista].sort((a, b) =>
    String(a.nome || "").localeCompare(String(b.nome || ""), "pt-BR"),
  );
}

function normalizar(inst) {
  return {
    id: String(inst?.id || ""),
    nome: String(inst?.nome || ""),
    serie: String(inst?.serie || ""),
    patrimonio: String(inst?.patrimonio || ""),
    validade: inst?.validade ? String(inst.validade).slice(0, 10) : "",
    atualizadoEm: inst?.atualizadoEm || "",
    atualizadoPor: inst?.atualizadoPor || "",
  };
}

function limpar(lista) {
  if (!Array.isArray(lista)) return null;
  const itens = lista.map(normalizar).filter((inst) => inst.id && inst.nome);
  return itens.length ? ordenar(itens) : null;
}

function lerCache() {
  try {
    return limpar(JSON.parse(localStorage.getItem(CHAVE_CACHE) || "null"));
  } catch {
    return null;
  }
}

function gravarCache(lista) {
  try {
    localStorage.setItem(CHAVE_CACHE, JSON.stringify(lista));
  } catch {
  }
}

let lista = lerCache() || ordenar(INSTRUMENTOS_TAF.map(normalizar));
let doServidor = false;
let buscando = null;
const ouvintes = new Set();

function publicar(novaLista) {
  lista = ordenar(novaLista);
  doServidor = true;
  gravarCache(lista);
  for (const ouvinte of ouvintes) ouvinte(lista);
}

export function listaInstrumentos() {
  return lista;
}

export function instrumentoPorId(id) {
  return lista.find((inst) => inst.id === id) || null;
}

export function assinarInstrumentos(ouvinte) {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

export async function carregarInstrumentos({ forcar = false } = {}) {
  if (!forcar && doServidor) return lista;
  if (!buscando) {
    buscando = (async () => {
      const token = localStorage.getItem("token");
      if (!token) return lista;
      const res = await fetch(`${API_URL}/taf/instrumentos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const itens = limpar(data?.instrumentos);
      if (itens) publicar(itens);
      return lista;
    })().finally(() => {
      buscando = null;
    });
  }
  return buscando;
}

async function escrever(caminho, metodo, corpo) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_URL}/taf/instrumentos${caminho}`, {
    method: metodo,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const erro = new Error(data?.error || `Não deu para salvar (HTTP ${res.status}).`);
    erro.campo = data?.campo || "";
    throw erro;
  }
  return data;
}

export async function criarInstrumento(dados) {
  const criado = normalizar(await escrever("", "POST", dados));
  publicar([...lista.filter((i) => i.id !== criado.id), criado]);
  return criado;
}

export async function salvarInstrumento(id, dados) {
  const salvo = normalizar(await escrever(`/${encodeURIComponent(id)}`, "PUT", dados));
  publicar(lista.map((inst) => (inst.id === salvo.id ? salvo : inst)));
  return salvo;
}

export async function excluirInstrumento(id) {
  await escrever(`/${encodeURIComponent(id)}`, "DELETE");
  publicar(lista.filter((inst) => inst.id !== id));
}

export function hojeISO() {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

export function formatarData(iso) {
  const texto = String(iso || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return "";
  const [ano, mes, dia] = texto.split("-");
  return `${dia}/${mes}/${ano}`;
}

function diasAte(iso, hoje) {
  const dia = (texto) => {
    const [ano, mes, d] = texto.split("-").map(Number);
    return Date.UTC(ano, mes - 1, d);
  };
  return Math.round((dia(iso) - dia(hoje)) / 86400000);
}

export const AVISO_DIAS = 30;

export function situacaoValidade(inst, hoje = hojeISO()) {
  const validade = String(inst?.validade || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(validade)) {
    return {
      estado: "sem-validade",
      validade: "",
      vencido: false,
      dias: null,
      texto: "Sem validade cadastrada",
      curto: "Sem validade",
    };
  }

  const dias = diasAte(validade, hoje);
  const data = formatarData(validade);

  if (dias < 0) {
    return {
      estado: "vencido",
      validade,
      vencido: true,
      dias,
      texto: `VENCIDO em ${data}`,
      curto: "VENCIDO",
    };
  }

  if (dias === 0) {
    return {
      estado: "vence-perto",
      validade,
      vencido: false,
      dias,
      texto: `Vence hoje (${data})`,
      curto: "Vence hoje",
    };
  }

  if (dias <= AVISO_DIAS) {
    return {
      estado: "vence-perto",
      validade,
      vencido: false,
      dias,
      texto: `Vence em ${dias} dia${dias === 1 ? "" : "s"} (${data})`,
      curto: `Vence em ${dias}d`,
    };
  }

  return {
    estado: "ok",
    validade,
    vencido: false,
    dias,
    texto: `Validade ${data}`,
    curto: `Validade ${data}`,
  };
}

export function useInstrumentosTaf() {
  const [instrumentos, setInstrumentos] = useState(lista);
  const [carregando, setCarregando] = useState(!doServidor);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const parar = assinarInstrumentos(setInstrumentos);
    let ativo = true;

    carregarInstrumentos()
      .catch((err) => {
        console.error("[Instrumentos TAF] não deu para carregar:", err);
        if (ativo) setErro("Não deu para buscar a lista mais nova. Mostrando a última que já estava aqui.");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
      parar();
    };
  }, []);

  async function recarregar() {
    setErro("");
    setCarregando(true);
    try {
      await carregarInstrumentos({ forcar: true });
    } catch (err) {
      console.error("[Instrumentos TAF] não deu para recarregar:", err);
      setErro("Não deu para buscar a lista mais nova.");
    } finally {
      setCarregando(false);
    }
  }

  return { instrumentos, carregando, erro, recarregar };
}
