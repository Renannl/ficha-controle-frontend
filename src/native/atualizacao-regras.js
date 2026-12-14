
const ID_OK = /^[A-Za-z0-9][A-Za-z0-9._-]{2,63}$/;
const BUILD_OK = /^\d{8}-\d{6}$/;

export function manifestoValido(m) {
  if (!m || typeof m !== "object") return false;
  if (m.formato !== 1) return false;
  if (typeof m.bundleId !== "string" || !ID_OK.test(m.bundleId)) return false;
  if (m.bundleId === "public") return false;
  if (typeof m.build !== "string" || !BUILD_OK.test(m.build)) return false;
  if (typeof m.url !== "string" || !m.url) return false;
  if (typeof m.assinatura !== "string" || m.assinatura.length < 100) return false;
  if (m.nativoMin !== undefined && !Number.isInteger(m.nativoMin)) return false;
  return true;
}

export function decidir({
  manifesto,
  atual = null,
  proximo = null,
  buildDeste,
  buildNativo,
  bloqueados = [],
  baixados = [],
}) {
  if (!manifestoValido(manifesto)) return { acao: "nada", motivo: "manifesto inválido ou ausente" };

  const id = manifesto.bundleId;
  if ((manifesto.nativoMin ?? 1) > buildNativo) {
    return { acao: "nada", motivo: "este pacote exige um APK mais novo" };
  }
  if (bloqueados.includes(id)) {
    return { acao: "nada", motivo: "pacote bloqueado: já derrubou o app neste aparelho" };
  }
  if (id === atual) return { acao: "nada", motivo: "já está rodando este pacote" };
  if (id === proximo) return { acao: "nada", motivo: "este pacote já está agendado" };

  if (atual === null && manifesto.build <= buildDeste) {
    return { acao: "nada", motivo: "o pacote embutido no APK é igual ou mais novo" };
  }

  return baixados.includes(id)
    ? { acao: "agendar", motivo: "pacote já baixado, só falta agendar" }
    : { acao: "baixar", motivo: "pacote novo" };
}

export function situacaoDaAprovacao({ estado, buildDeste }) {
  if (!estado) return { codigo: "sem-estado", pode: false, texto: "Não consegui ler o estado das atualizações." };
  if (!estado.voceAprova) {
    return {
      codigo: "nao-aprovador",
      pode: false,
      texto: "Seu usuário não está autorizado a aprovar atualizações. Peça à TI.",
    };
  }
  const teste = estado.teste;
  if (!teste) return { codigo: "teste-vazio", pode: false, texto: "Não há pacote no canal de teste." };
  if (estado.producao && estado.producao.bundleId === teste.bundleId) {
    return { codigo: "ja-em-producao", pode: false, texto: "Teste e produção estão com o mesmo pacote. Nada a aprovar." };
  }
  if (teste.build !== buildDeste) {
    return {
      codigo: "outro-pacote",
      pode: false,
      texto: `Este tablet roda o build ${buildDeste}, mas o teste agora está no build ${teste.build}. Feche e abra o app de teste para carregar o novo, teste e aprove.`,
    };
  }
  return {
    codigo: "ok",
    pode: true,
    texto: `Você está testando o build ${teste.build}, o mesmo que irá para a produção.`,
  };
}

export function podeReverter({ estado }) {
  return !!(estado && estado.voceAprova && estado.producao && estado.anterior);
}

export function mensagemDeErro(status, corpo) {
  const do_servidor = corpo && typeof corpo === "object" && typeof corpo.erro === "string" ? corpo.erro : "";
  if (status === 0) return "Sem conexão com o servidor. Confira o Wi-Fi da empresa ou a VPN.";
  if (status === 401) return do_servidor || "Sua sessão expirou. Saia da conta e entre de novo.";
  if (status === 404 || status === 502 || status === 503) {
    return do_servidor || "O serviço de aprovação não respondeu. Avise a TI.";
  }
  return do_servidor || `Erro ${status} ao falar com o servidor.`;
}

export function canalDoApp(applicationId) {
  return /\.teste$/.test(String(applicationId || "")) ? "teste" : "producao";
}

export function resolverUrlDoPacote(url, base) {
  const raiz = new URL(base.endsWith("/") ? base : `${base}/`);
  const alvo = new URL(url, raiz);
  if (alvo.origin !== raiz.origin) throw new Error("pacote fora do servidor do app");
  if (alvo.protocol !== "https:") throw new Error("pacote sem HTTPS");
  return alvo.toString();
}
