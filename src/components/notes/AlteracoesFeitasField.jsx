export function precisaAlteracoesFeitas(ficha) {
  return (
    ficha?.statusAprovacao === "reprovado" ||
    ficha?.statusAprovacao === "revisao"
  );
}

export default function AlteracoesFeitasField({ ficha, onChange, style }) {
  if (!precisaAlteracoesFeitas(ficha)) return null;

  const vazio = !ficha.alteracoesFeitas?.trim();

  return (
    <div className="field" style={{ flex: 1, ...style }}>
      <label>
        Alterações Feitas
        <span
          style={{
            color: "var(--amber)",
            marginLeft: "4px",
            fontStyle: "italic",
          }}
        >
          *Obrigatório
        </span>
      </label>

      <textarea
        data-campo="alteracoesFeitas"
        value={ficha.alteracoesFeitas || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Exemplo: Corrigido número de série do instrumento X..."
        rows={6}
        style={{
          width: "100%",
          borderColor: vazio ? "var(--amber)" : "",
        }}
      />

      <p
        className="text-xs text-muted mt-2"
        style={{
          fontStyle: "italic",
          color: "var(--amber)",
        }}
      >
        Esta ficha já estava finalizada. Justifique as edições recentes.
      </p>
    </div>
  );
}
