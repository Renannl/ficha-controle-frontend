import AlteracoesFeitasField, {
  precisaAlteracoesFeitas,
} from "./AlteracoesFeitasField";

export default function NotesFields({
  ficha,
  observacoes,
  onChange,
  onChangeAlteracoes,
}) {
  const showAlteracoes = precisaAlteracoesFeitas(ficha);

  return (
    <div
      className="notes-fields-container"
      style={{
        display: "flex",
        gap: "20px",
        flexDirection: showAlteracoes ? "row" : "column",
      }}
    >
      <div className="field" style={{ flex: 1 }}>
        <label>Observações Gerais</label>

        <textarea
          value={observacoes}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Adicione observações sobre a execução, pendências, ocorrências..."
          rows={6}
        />

        <p className="text-xs text-muted mt-2" style={{ fontStyle: "italic" }}>
          No mais anotar no verso.
        </p>
      </div>

      <AlteracoesFeitasField ficha={ficha} onChange={onChangeAlteracoes} />
    </div>
  );
}
