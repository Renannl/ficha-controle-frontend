import React from "react";

export default function ConfirmModal({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  type = "danger",
  showCancel = true,
  itens = null,
  onIr = null,
}) {
  if (!isOpen) return null;

  const temItens = Array.isArray(itens) && itens.length > 0;

  const getIcon = () => {
    if (type === "success") return "✅";
    if (type === "danger" && !temItens) return "🗑️";
    return "⚠️";
  };

  return (
    <div className="modal-overlay animate-fadeIn">
      <div
        className={`confirm-modal card-glow animate-popIn ${temItens ? "confirm-modal--itens" : ""}`}
      >
        <div className="confirm-modal-icon">{getIcon()}</div>
        <h3 className="confirm-modal-title">{title}</h3>
        <p className="confirm-modal-message">{message}</p>

        {temItens && (
          <ul className="confirm-modal-itens">
            {itens.map((item, i) => (
              <li key={i} className="confirm-modal-item">
                <span className="confirm-modal-item-texto">{item.texto}</span>
                {onIr && item.tab && (
                  <button
                    type="button"
                    className="confirm-modal-ir"
                    onClick={() => onIr(item)}
                  >
                    Ir até o campo
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}

        <div className="confirm-modal-actions">
          {showCancel && (
            <button className="btn-modal-cancel" onClick={onCancel}>
              {cancelText}
            </button>
          )}
          <button
            className={`btn-modal-confirm ${type === "danger" ? "btn-danger" : "btn-primary"} ${!showCancel ? "w-full" : ""}`}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
