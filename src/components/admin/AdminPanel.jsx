import { useState } from "react";
import { LogOut, User, Users, Wrench } from "lucide-react";
import { useUsers } from "../../hooks/useUsers";
import { cargosDe } from "../../utils/roles";
import UserForm from "./UserForm";
import UserTable from "./UserTable";
import LoadingState from "./LoadingState";
import TafInstrumentosPanel from "./TafInstrumentosPanel";

const ABAS = [
  { id: "acessos", titulo: "Acessos e permissões", Icone: Users },
  { id: "instrumentos", titulo: "Instrumentos da TAF", Icone: Wrench },
];

export default function AdminPanel({ onBack, onUserUpdated }) {
  const { users, loading, updateUser } = useUsers();

  const [aba, setAba] = useState("acessos");
  const [editingUser, setEditingUser] = useState(null);
  const [nome, setNome] = useState("");
  const [cargos, setCargos] = useState([]);
  const [permissoes, setPermissoes] = useState([]);
  const [active, setActive] = useState(true);

  function resetForm() {
    setEditingUser(null);
    setNome("");
    setCargos([]);
    setPermissoes([]);
    setActive(true);
  }

  function editarUsuario(user) {
    setEditingUser(user);
    setNome(user.nome || "");
    setCargos(cargosDe(user));
    setPermissoes(user.permissoes || user.permissions || []);
    setActive(user.active ?? true);
  }

  async function salvarUsuario() {
    if (!editingUser) return;

    try {
      const payload = {
        nome,
        cargos,
        permissoes,
        active,
        role: cargos.includes("admin") ? "admin" : cargos[0] || "",
      };

      await updateUser(editingUser.id, payload);

      onUserUpdated?.({
        ...editingUser,
        ...payload,
      });

      alert("Usuário atualizado");
      resetForm();
    } catch (err) {
      console.error(err);
      alert("Erro atualizar usuário");
    }
  }

  if (loading) {
    return <LoadingState />;
  }

  return (
    <div className="admin-panel animate-fadeIn">
      <header className="admin-header">
        <div className="container flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              className="back-button-circular"
              onClick={onBack}
              title="Sair da Administração"
            >
              <LogOut size={18} />
            </button>
            <div className="admin-title-group">
              <h1 className="text-xl font-bold">Configurações do Sistema</h1>
              <p className="text-xs text-muted">
                {aba === "instrumentos"
                  ? "Instrumentos e validade da ficha de TAF"
                  : "Acessos e permissões"}
              </p>
            </div>
          </div>
          <div className="admin-status-badge">
            <span className="status-dot"></span>
            Interface Administrador
          </div>
        </div>
      </header>

      <nav className="admin-abas container" aria-label="Seções das configurações">
        {ABAS.map(({ id, titulo, Icone }) => (
          <button
            key={id}
            type="button"
            className={`admin-aba${aba === id ? " admin-aba-ativa" : ""}`}
            onClick={() => setAba(id)}
          >
            <Icone size={15} />
            {titulo}
          </button>
        ))}
      </nav>

      {aba === "instrumentos" ? (
        <div className="admin-content-um container">
          <TafInstrumentosPanel />
        </div>
      ) : (
      <div className="admin-content-grid container">
        <UserForm
          editingUser={editingUser}
          nome={nome}
          setNome={setNome}
          cargos={cargos}
          setCargos={setCargos}
          permissoes={permissoes}
          setPermissoes={setPermissoes}
          active={active}
          setActive={setActive}
          salvarUsuario={salvarUsuario}
          cancelarEdicao={resetForm}
        />

        <div className="admin-col-list">
          <section className="admin-card">
            <div className="admin-card-header">
              <div className="card-icon">
                <User size={18} />
              </div>
              <h3 className="text-md font-bold">Equipe Cadastrada</h3>
            </div>
            <UserTable users={users} onEdit={editarUsuario} />
          </section>
        </div>
      </div>
      )}
    </div>
  );
}
