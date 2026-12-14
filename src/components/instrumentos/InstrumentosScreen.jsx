import { useEffect, useState } from "react";
import { ArrowLeft, LogOut, Moon, Sun } from "lucide-react";
import { ROLES } from "../../data/users";
import { getRoleColor } from "../../utils/roleColors";
import { useFotoDoUsuario } from "../../utils/useFotoDoUsuario";
import TafInstrumentosPanel from "../admin/TafInstrumentosPanel";

function obterSaudacao() {
  const h = new Date().getHours();
  if (h < 6) return "Boa madrugada";
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

export default function InstrumentosScreen({
  user,
  theme,
  onToggleTheme,
  onLogout,
  onVoltar,
}) {
  const primeiroNome = (user?.nome || "Usuário").split(" ")[0];
  const roleColor = getRoleColor(user?.role) || "#8b5cf6";

  const foto = useFotoDoUsuario(user?.username);
  const [fotoQuebrada, setFotoQuebrada] = useState(false);
  useEffect(() => setFotoQuebrada(false), [foto]);
  const mostrarFoto = Boolean(foto) && !fotoQuebrada;

  return (
    <div className="app animate-fadeIn">
      <div className="user-bar">
        <div className="user-info">
          <div
            className={`user-avatar${mostrarFoto ? " user-avatar--foto" : ""}`}
            style={{ background: roleColor }}
          >
            {mostrarFoto ? (
              <img src={foto} alt="" onError={() => setFotoQuebrada(true)} />
            ) : (
              (user?.nome || "?")[0].toUpperCase()
            )}
          </div>

          <div className="user-identity">
            <div className="user-name">{user?.nome || "Usuário"}</div>
            <span
              className="user-role-badge"
              style={{ background: `${roleColor}1f`, color: roleColor }}
            >
              {ROLES[user?.role] || "Instrumentos da TAF"}
            </span>
          </div>
        </div>

        <div className="user-actions">
          {onVoltar && (
            <button
              className="icon-btn"
              onClick={onVoltar}
              title="Voltar para as fichas"
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <button
            className="icon-btn"
            onClick={onToggleTheme}
            title={theme === "light" ? "Modo escuro" : "Modo claro"}
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <button
            className="icon-btn icon-btn--logout"
            onClick={onLogout}
            title="Sair"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>

      <div className="home-header">
        <div className="home-header-left">
          <div className="home-brand">
            <img
              src="/brand/gestor-de-fichas-simbolo.svg"
              alt="Gestor de Fichas"
              className="home-logo-img marca-clara"
            />
            <img
              src="/brand/gestor-de-fichas-simbolo-negativo.svg"
              alt=""
              aria-hidden="true"
              className="home-logo-img marca-escura"
            />
            <h1>Instrumentos da TAF</h1>
          </div>

          <div className="home-greeting">
            <span className="home-greeting-title">
              {obterSaudacao()}, {primeiroNome}
            </span>
            <span className="instr-tela-sub">
              Validade da calibração, cadastro de instrumento novo e impressão
              da Lista de Instrumentos TAF.
            </span>
          </div>
        </div>
      </div>

      <div className="admin-content-um container">
        <TafInstrumentosPanel />
      </div>
    </div>
  );
}
