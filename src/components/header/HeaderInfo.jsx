import { Pencil } from "lucide-react";
import { OPERACOES } from "../../data/fichaTemplate";

export default function HeaderInfo({ ficha, onRenomear }) {
  const opLabel = OPERACOES[ficha.operacao]?.label || ficha.operacao;

  return (
    <div className="header-info-wrap">
      <img src="/brand/gestor-de-fichas-simbolo.svg" alt="Gestor de Fichas" className="header-logo marca-clara" />
      <img src="/brand/gestor-de-fichas-simbolo-negativo.svg" alt="" aria-hidden="true" className="header-logo marca-escura" />

      <div className="header-info">
        <div className="header-title">
          {ficha.nomeEquipamento || "Nova Ficha"}
          {onRenomear && (
            <button
              type="button"
              className="colecao-titulo-editar header-titulo-editar"
              onClick={onRenomear}
              title="Alterar o título da ficha"
              aria-label="Alterar o título da ficha"
            >
              <Pencil size={14} />
            </button>
          )}
        </div>

        <div className="header-sub">
          {ficha.codigo} · {opLabel}
        </div>

        <span className="header-sub">Criada por: {ficha.criadoPor || "-"}</span>
      </div>
    </div>
  );
}
