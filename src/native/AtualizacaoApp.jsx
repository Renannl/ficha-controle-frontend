import { useCallback, useEffect, useState } from "react";
import { isApp } from "./nativeApp";
import {
  BUILD_DESTE_CODIGO,
  aprovarParaProducao,
  infoDoApp,
  iniciarAtualizacao,
  lerEstadoDaAprovacao,
  reverterProducao,
} from "./atualizacao";
import { podeReverter, situacaoDaAprovacao } from "./atualizacao-regras";

function Pacote({ titulo, p, vazio }) {
  return (
    <div className="ota-linha">
      <span className="ota-rotulo">{titulo}</span>
      {p ? (
        <span className="ota-valor">
          build {p.build}
          {p.nota ? <em> · {p.nota}</em> : null}
        </span>
      ) : (
        <span className="ota-valor ota-vazio">{vazio}</span>
      )}
    </div>
  );
}

function PainelDeAprovacao({ onFechar }) {
  const [estado, setEstado] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [confirmando, setConfirmando] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState("");

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro("");
    const r = await lerEstadoDaAprovacao();
    if (r.ok) setEstado(r.dados);
    else {
      setEstado(null);
      setErro(r.erro);
    }
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const sit = estado ? situacaoDaAprovacao({ estado, buildDeste: BUILD_DESTE_CODIGO }) : null;
  const reverte = estado ? podeReverter({ estado }) : false;

  async function confirmar() {
    const acao = confirmando;
    setEnviando(true);
    setErro("");
    setResultado("");
    const r =
      acao === "promover"
        ? await aprovarParaProducao(estado.teste.bundleId)
        : await reverterProducao(estado.producao.bundleId);
    setEnviando(false);
    setConfirmando(null);
    if (!r.ok) {
      await carregar();
      setErro(r.erro);
      return;
    }
    const prod = r.dados.producao;
    setResultado(
      acao === "promover"
        ? r.dados.jaEstava
          ? "Esse pacote já estava na produção."
          : `Aprovado. A produção agora oferece o build ${prod.build}. Os tablets passam a usar no próximo início do app ou quando a pessoa sair da conta.`
        : `Pronto. A produção voltou ao build ${prod.build}.`,
    );
    await carregar();
  }

  return (
    <div className="ota-fundo" role="dialog" aria-modal="true" aria-label="Aprovar atualização">
      <div className="ota-painel">
        <h2>Atualização do Gestor de Fichas</h2>

        {carregando && !estado ? <p className="ota-aviso">Consultando o servidor…</p> : null}
        {erro ? <p className="ota-erro">{erro}</p> : null}

        {estado ? (
          <>
            <div className="ota-grade">
              <Pacote titulo="Neste tablet" p={{ build: BUILD_DESTE_CODIGO }} vazio="" />
              <Pacote titulo="Canal de teste" p={estado.teste} vazio="vazio" />
              <Pacote titulo="Produção (tablets da fábrica)" p={estado.producao} vazio="nenhum pacote ainda" />
            </div>
            <p
              className={`ota-aviso${sit.pode ? " ota-aviso--ok" : ""}${sit.codigo === "ja-em-producao" ? " ota-aviso--info" : ""}`}
            >
              {sit.texto}
            </p>
            <p className="ota-quem">
              Conectado como <strong>{estado.usuario}</strong>
            </p>
          </>
        ) : null}

        {resultado ? <p className="ota-resultado">{resultado}</p> : null}

        {confirmando ? (
          <div className="ota-confirma">
            <p>
              {confirmando === "promover"
                ? `Confirma enviar o build ${estado.teste.build} para os tablets da produção?`
                : `Confirma voltar a produção para o build ${estado.anterior.build}?`}
            </p>
            <div className="ota-botoes">
              <button type="button" className="ota-btn ota-btn--forte" disabled={enviando} onClick={confirmar}>
                {enviando ? "Enviando…" : confirmando === "promover" ? "Sim, aprovar" : "Sim, voltar"}
              </button>
              <button type="button" className="ota-btn" disabled={enviando} onClick={() => setConfirmando(null)}>
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <div className="ota-botoes">
            {estado && sit.pode ? (
              <button type="button" className="ota-btn ota-btn--forte" onClick={() => setConfirmando("promover")}>
                Aprovar e enviar para a produção
              </button>
            ) : null}
            {estado && reverte ? (
              <button type="button" className="ota-btn ota-btn--perigo" onClick={() => setConfirmando("reverter")}>
                Voltar a produção ao build {estado.anterior.build}
              </button>
            ) : null}
            <button type="button" className="ota-btn" onClick={carregar} disabled={carregando}>
              Atualizar
            </button>
            <button type="button" className="ota-btn" onClick={onFechar}>
              Fechar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AtualizacaoApp() {
  const [info, setInfo] = useState(null);
  const [painel, setPainel] = useState(false);

  useEffect(() => {
    if (!isApp) return;
    iniciarAtualizacao();
    infoDoApp()
      .then(setInfo)
      .catch(() => {});
  }, []);

  if (!isApp || !info) return null;

  const teste = info.canal === "teste";
  if (!teste) {
    return (
      <div className="versao-app" aria-hidden="true">
        Gestor de Fichas · v{info.versao} · build {BUILD_DESTE_CODIGO}
      </div>
    );
  }
  return (
    <>
      <button type="button" className="versao-app versao-app--teste" onClick={() => setPainel(true)}>
        TESTE · v{info.versao} · build {BUILD_DESTE_CODIGO} · aprovar ▸
      </button>
      {painel ? <PainelDeAprovacao onFechar={() => setPainel(false)} /> : null}
    </>
  );
}
