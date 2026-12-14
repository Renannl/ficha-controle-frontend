import { useEffect, useState } from "react";
import { isApp } from "./nativeApp";
import { aoMudarAtualizacaoPendente, aplicarSePendente, haAtualizacaoPendente } from "./atualizacao";
import { salvarTudo, textoDasFalhas } from "./salvamento";

const ADIAR_MS = 30 * 60 * 1000;
let dispensadoAte = 0;

export function AvisoAtualizacaoView({
  logado,
  fase = "aviso",
  falhas = [],
  onSalvarESair,
  onAtualizarAgora,
  onDepois,
}) {
  const ocupado = fase === "salvando" || fase === "aplicando";
  return (
    <div className="atualiza-fundo" role="presentation">
      <div className="atualiza-cartao" role="alertdialog" aria-modal="true" aria-labelledby="atualiza-titulo" aria-describedby="atualiza-texto">
        <div className="atualiza-icone" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12a9 9 0 1 1-3-6.7" />
            <path d="M21 4v5h-5" />
          </svg>
        </div>
        <h2 id="atualiza-titulo">Atualização do app disponível</h2>

        {fase === "salvando" ? (
          <p id="atualiza-texto" className="atualiza-status">
            <span className="atualiza-giro" aria-hidden="true" /> Salvando suas alterações…
          </p>
        ) : fase === "aplicando" ? (
          <p id="atualiza-texto" className="atualiza-status">
            <span className="atualiza-giro" aria-hidden="true" /> Aplicando a atualização…
          </p>
        ) : logado ? (
          <>
            <p id="atualiza-texto">
              A atualização do app está disponível. Salve seu progresso, saia da sua conta e entre novamente para
              aplicá-la.
            </p>
            <p className="atualiza-nota">
              O botão abaixo grava tudo o que estiver pendente nas fichas e sai da conta. Formulários que têm botão
              próprio de salvar (como o RNC) precisam ser salvos antes.
            </p>
          </>
        ) : (
          <p id="atualiza-texto">A atualização do app está disponível. Toque em “Atualizar agora” para aplicá-la.</p>
        )}

        {fase === "erro" ? (
          <div className="atualiza-erro" role="alert">
            Não consegui salvar tudo ({textoDasFalhas(falhas)}). Verifique a conexão e tente de novo. O que está na
            tela continua aí: nada foi perdido e você não foi deslogado.
          </div>
        ) : null}

        <div className="atualiza-botoes">
          {logado ? (
            <button type="button" className="atualiza-btn atualiza-btn--forte" onClick={onSalvarESair} disabled={ocupado} autoFocus>
              {fase === "erro" ? "Tentar de novo" : "Salvar tudo e deslogar"}
            </button>
          ) : (
            <button type="button" className="atualiza-btn atualiza-btn--forte" onClick={onAtualizarAgora} disabled={ocupado} autoFocus>
              Atualizar agora
            </button>
          )}
          <button type="button" className="atualiza-btn" onClick={onDepois} disabled={ocupado}>
            {fase === "erro" ? "Voltar ao app" : logado ? "Agora não" : "Depois"}
          </button>
        </div>
        {fase === "aviso" ? <p className="atualiza-rodape">Se adiar, o aviso volta em 30 minutos.</p> : null}
      </div>
    </div>
  );
}

export default function AvisoAtualizacao({ logado, onSair }) {
  const [pendente, setPendente] = useState(haAtualizacaoPendente());
  const [fase, setFase] = useState("aviso");
  const [falhas, setFalhas] = useState([]);
  const [ate, setAte] = useState(dispensadoAte);
  const [, atualizarTela] = useState(0);

  useEffect(() => {
    setPendente(haAtualizacaoPendente());
    return aoMudarAtualizacaoPendente(setPendente);
  }, []);

  useEffect(() => {
    const falta = ate - Date.now();
    if (falta <= 0) return undefined;
    const t = setTimeout(() => atualizarTela((n) => n + 1), falta + 50);
    return () => clearTimeout(t);
  }, [ate]);

  if (!isApp || !pendente || Date.now() < ate) return null;

  function depois() {
    dispensadoAte = Date.now() + ADIAR_MS;
    setAte(dispensadoAte);
    setFase("aviso");
    setFalhas([]);
  }

  async function salvarESair() {
    setFase("salvando");
    const r = await salvarTudo();
    if (!r.ok) {
      setFalhas(r.falhas);
      setFase("erro");
      return;
    }
    setFase("aviso");
    onSair();
  }

  async function atualizarAgora() {
    setFase("aplicando");
    const recarregou = await aplicarSePendente();
    if (!recarregou) setFase("aviso");
  }

  return (
    <AvisoAtualizacaoView
      logado={logado}
      fase={fase}
      falhas={falhas}
      onSalvarESair={salvarESair}
      onAtualizarAgora={atualizarAgora}
      onDepois={depois}
    />
  );
}
