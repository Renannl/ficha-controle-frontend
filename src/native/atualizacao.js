import { CapacitorHttp } from "@capacitor/core";
import { isApp } from "./nativeApp";
import { canalDoApp, decidir, manifestoValido, mensagemDeErro, resolverUrlDoPacote } from "./atualizacao-regras";

const API_URL = import.meta.env.VITE_API_URL || "";
const INTERVALO_MS = 20 * 60 * 1000;
const ENTRE_VERIFICACOES_MS = 90 * 1000;
const TIMEOUT_REDE_MS = 10 * 1000;

export const BUILD_DESTE_CODIGO = typeof __BUILD_ID__ !== "undefined" ? __BUILD_ID__ : "dev";

let iniciado = false;
let verificando = false;
let ultimaVerificacao = 0;
let infoCache = null;

let pendente = false;
const ouvintes = new Set();
export const haAtualizacaoPendente = () => pendente;
export function aoMudarAtualizacaoPendente(fn) {
  ouvintes.add(fn);
  return () => ouvintes.delete(fn);
}
async function conferirPendencia() {
  try {
    const { LU } = await plugin();
    const [atual, proximo] = await Promise.all([LU.getCurrentBundle(), LU.getNextBundle()]);
    const agora = (proximo.bundleId ?? null) !== (atual.bundleId ?? null);
    if (agora === pendente) return;
    pendente = agora;
    ouvintes.forEach((fn) => fn(pendente));
  } catch (err) {
    anotar("pendencia", err);
  }
}

async function plugin() {
  const { LiveUpdate } = await import("@capawesome/capacitor-live-update");
  return { LU: LiveUpdate };
}

function anotar(etapa, err) {
  console.warn("[atualizacao]", etapa, err?.message || err || "");
}

export async function infoDoApp() {
  if (infoCache) return infoCache;
  const { App } = await import("@capacitor/app");
  const i = await App.getInfo();
  infoCache = {
    id: i.id,
    versao: i.version,
    build: parseInt(i.build, 10) || 0,
    canal: canalDoApp(i.id),
  };
  return infoCache;
}

function baseDoServidor() {
  return `${new URL(API_URL).origin}/ota`;
}

async function lerManifesto(canal) {
  const url = `${baseDoServidor()}/${canal}.json?t=${Date.now()}`;
  const r = await CapacitorHttp.get({
    url,
    responseType: "text",
    headers: { "Cache-Control": "no-cache" },
    connectTimeout: TIMEOUT_REDE_MS,
    readTimeout: TIMEOUT_REDE_MS,
  });
  if (r.status !== 200) throw new Error(`manifesto HTTP ${r.status}`);
  const texto = typeof r.data === "string" ? r.data : JSON.stringify(r.data);
  const m = JSON.parse(texto);
  return manifestoValido(m) ? m : null;
}

async function verificar(forcar = false) {
  if (!isApp || verificando) return;
  const agora = Date.now();
  if (!forcar && agora - ultimaVerificacao < ENTRE_VERIFICACOES_MS) return;
  verificando = true;
  ultimaVerificacao = agora;
  try {
    const info = await infoDoApp();
    const manifesto = await lerManifesto(info.canal);
    if (!manifesto) return;

    const { LU } = await plugin();
    const [atual, proximo, bloqueados, baixados] = await Promise.all([
      LU.getCurrentBundle(),
      LU.getNextBundle(),
      LU.getBlockedBundles(),
      LU.getBundles(),
    ]);

    const d = decidir({
      manifesto,
      atual: atual.bundleId ?? null,
      proximo: proximo.bundleId ?? null,
      buildDeste: BUILD_DESTE_CODIGO,
      buildNativo: info.build,
      bloqueados: bloqueados.bundleIds || [],
      baixados: baixados.bundleIds || [],
    });
    if (d.acao === "nada") return;

    if (d.acao === "baixar") {
      await LU.downloadBundle({
        bundleId: manifesto.bundleId,
        url: resolverUrlDoPacote(manifesto.url, baseDoServidor()),
        artifactType: "zip",
        signature: manifesto.assinatura,
      });
    }
    await LU.setNextBundle({ bundleId: manifesto.bundleId });
    console.info("[atualizacao]", `pacote ${manifesto.bundleId} pronto (${info.canal})`);
  } catch (err) {
    anotar("verificar", err);
  } finally {
    verificando = false;
    conferirPendencia();
  }
}

export async function iniciarAtualizacao() {
  if (!isApp || iniciado) return;
  iniciado = true;
  try {
    const { LU } = await plugin();
    await LU.ready();
  } catch (err) {
    anotar("ready", err);
  }

  verificar(true);
  setInterval(() => verificar(), INTERVALO_MS);
  try {
    const { App } = await import("@capacitor/app");
    App.addListener("appStateChange", ({ isActive }) => {
      if (isActive) verificar();
    });
  } catch (err) {
    anotar("appStateChange", err);
  }
}

async function chamarServicoDeAprovacao(metodo, rota, corpo) {
  const info = await infoDoApp();
  if (info.canal !== "teste") return { ok: false, status: 0, erro: "A aprovação só existe no app Fichas TESTE." };
  const token = localStorage.getItem("token");
  if (!token) return { ok: false, status: 401, erro: "Entre na sua conta do Gestor de Fichas e abra este painel de novo." };
  try {
    const r = await CapacitorHttp.request({
      method: metodo,
      url: `${new URL(API_URL).origin}/ota-api${rota}`,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      data: corpo,
      responseType: "text",
      connectTimeout: TIMEOUT_REDE_MS,
      readTimeout: TIMEOUT_REDE_MS,
    });
    let dados = null;
    try {
      dados = typeof r.data === "string" ? JSON.parse(r.data) : r.data;
    } catch {
    }
    if (r.status >= 200 && r.status < 300 && dados) return { ok: true, status: r.status, dados };
    return { ok: false, status: r.status, erro: mensagemDeErro(r.status, dados) };
  } catch (err) {
    anotar("aprovacao", err);
    return { ok: false, status: 0, erro: mensagemDeErro(0) };
  }
}

export const lerEstadoDaAprovacao = () => chamarServicoDeAprovacao("GET", "/estado");

export const aprovarParaProducao = (bundleId) => chamarServicoDeAprovacao("POST", "/promover", { bundleId });

export const reverterProducao = (atual) => chamarServicoDeAprovacao("POST", "/reverter", { atual });

export async function aplicarSePendente() {
  if (!isApp) return false;
  try {
    const { LU } = await plugin();
    const [atual, proximo] = await Promise.all([LU.getCurrentBundle(), LU.getNextBundle()]);
    if ((proximo.bundleId ?? null) === (atual.bundleId ?? null)) return false;
    await LU.reload();
    return true;
  } catch (err) {
    anotar("aplicarSePendente", err);
    return false;
  }
}
