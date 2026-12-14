import { PenLine } from "lucide-react";
import SignatureBlock from "./SignatureBlock";
import SignatureFinalize from "./SignatureFinalize";

function getRoles(ficha) {
  const operacao = String(ficha?.operacao ?? "");
  const roles = [];

  if (operacao === "50") roles.push({ key: "tecnico", label: "Técnico" });
  if (operacao === "80") roles.push({ key: "tecnico", label: "Executante" });

  roles.push({ key: "supervisor", label: "Supervisor de Produção" });
  roles.push({ key: "qualidade", label: "Responsável pela Qualidade" });

  return roles;
}

export default function SignatureSection({
  ficha,
  assinaturas,
  onSign,
  onNameChange,
  onFinalizar,
}) {
  const roles = getRoles(ficha);
  const descricao = roles.map((role) => role.label).join(", ");

  return (
    <div className="signatures-section">
      <div
        className="card mb-3"
        style={{
          padding: 0,
          overflow: "visible",
          background: "transparent",
          border: "none",
          boxShadow: "none",
        }}
      >
        <div
          className="section-header"
          style={{
            padding: "0 0 12px",
            marginBottom: 16,
          }}
        >
          <div className="section-icon">
            <PenLine size={18} />
          </div>

          <div>
            <h2>Assinaturas</h2>
            <p>{descricao}</p>
          </div>
        </div>
      </div>

      {roles.map((role) => (
        <SignatureBlock
          key={role.key}
          role={role}
          sig={assinaturas?.[role.key] ?? {}}
          onNameChange={onNameChange}
          onSign={onSign}
        />
      ))}

      <SignatureFinalize onFinalizar={onFinalizar} />
    </div>
  );
}
