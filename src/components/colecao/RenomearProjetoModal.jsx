import { useState } from "react";

export default function RenomearProjetoModal({
  colecao,
  etiquetaInd = "",
  onSalvar,
  onFechar,
  valorAtual,
  titulo = "Alterar o título do projeto",
  descricao = "A pasta do projeto no SharePoint é renomeada junto.",
  maximo = 100,
  mensagemSucesso,
}) {
  const atual = String(valorAtual ?? colecao?.cliente ?? "");
  const [nome, setNome] = useState(atual);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [resultado, setResultado] = useState(null);

  const limpo = nome.replace(/\s+/g, " ").trim();
  const podeSalvar =
    !salvando && limpo.length >= 2 && limpo.length <= maximo && limpo !== atual;

  async function salvar(e) {
    e?.preventDefault?.();
    if (!podeSalvar) return;
    setSalvando(true);
    setErro("");
    try {
      setResultado(await onSalvar(limpo));
    } catch (err) {
      setErro(err?.message || "Erro ao alterar o título.");
    } finally {
      setSalvando(false);
    }
  }

  if (resultado) {
    const pasta = resultado.pasta || {};
    return (
      <div className="modal-overlay animate-fadeIn">
        <div className="confirm-modal card-glow animate-popIn renomear-projeto">
          <div className="confirm-modal-icon">✅</div>
          <h3 className="confirm-modal-title">Título alterado</h3>
          <p className="confirm-modal-message">
            {mensagemSucesso ? (
              mensagemSucesso(resultado)
            ) : (
              <>
            {pasta.renomeada
              ? `A pasta do SharePoint agora se chama "${pasta.para}".`
              : pasta.de && pasta.de !== pasta.para
                ? `Não havia no SharePoint uma pasta chamada "${pasta.de}", então nenhuma pasta foi renomeada.`
                : "O nome da pasta do SharePoint não precisou mudar."}{" "}
            A etiqueta e o QR Code das fichas já saem com o nome novo.
              </>
            )}
          </p>
          <div className="confirm-modal-actions">
            <button
              className="btn-modal-confirm btn-primary w-full"
              onClick={onFechar}
            >
              Entendido
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay animate-fadeIn">
      <form
        className="confirm-modal card-glow animate-popIn renomear-projeto"
        onSubmit={salvar}
      >
        <h3 className="confirm-modal-title">{titulo}</h3>
        <p className="confirm-modal-message">{descricao}</p>

        <label className="renomear-projeto-rotulo" htmlFor="renomear-projeto-nome">
          Título
        </label>
        <div className="renomear-projeto-linha">
          <input
            id="renomear-projeto-nome"
            className="renomear-projeto-input"
            value={nome}
            maxLength={maximo}
            autoFocus
            onChange={(e) => setNome(e.target.value)}
          />
          {etiquetaInd && (
            <span className="renomear-projeto-ind">- {etiquetaInd}</span>
          )}
        </div>

        {erro && (
          <p className="renomear-projeto-erro" role="alert">
            {erro}
          </p>
        )}

        <div className="confirm-modal-actions">
          <button
            type="button"
            className="btn-modal-cancel"
            onClick={onFechar}
            disabled={salvando}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="btn-modal-confirm btn-primary"
            disabled={!podeSalvar}
          >
            {salvando ? "Salvando…" : "Salvar"}
          </button>
        </div>
      </form>
    </div>
  );
}
