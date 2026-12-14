import { AlertTriangle, X } from "lucide-react";
import {
  situacaoValidade,
  useInstrumentosTaf,
} from "../../data/instrumentosTaf";

function etiqueta(inst, situacao) {
  const serie = inst.serie ? `Série ${inst.serie}` : "sem série";
  return `${inst.nome} — ${serie} · ${situacao.texto}`;
}

export default function TafEquipamentos({ selecionados, onToggle }) {
  const { instrumentos, carregando } = useInstrumentosTaf();

  const comSituacao = instrumentos.map((inst) => ({
    ...inst,
    situacao: situacaoValidade(inst),
  }));

  const escolhidos = comSituacao.filter((inst) =>
    selecionados.includes(inst.id),
  );
  const disponiveis = comSituacao.filter(
    (inst) => !selecionados.includes(inst.id),
  );
  const vencidosEscolhidos = escolhidos.filter((inst) => inst.situacao.vencido);

  return (
    <>
      <div className="taf-section-title taf-equip-titulo">
        <span>EQUIPAMENTOS UTILIZADOS</span>
        <span className="taf-equip-contador">
          {escolhidos.length} de {comSituacao.length}
          {carregando ? " · atualizando…" : ""}
        </span>
      </div>

      <div className="taf-equip-box">
        <select
          className="taf-equip-select"
          value=""
          disabled={disponiveis.length === 0}
          onChange={(e) => {
            if (e.target.value) onToggle(e.target.value);
          }}
        >
          <option value="">
            {disponiveis.length > 0
              ? "+ Adicionar instrumento usado no teste"
              : "Todos os instrumentos já foram adicionados"}
          </option>
          {disponiveis.map((inst) => (
            <option
              key={inst.id}
              value={inst.id}
              className={
                inst.situacao.vencido ? "taf-equip-opcao-vencida" : undefined
              }
            >
              {etiqueta(inst, inst.situacao)}
            </option>
          ))}
        </select>

        {vencidosEscolhidos.length > 0 && (
          <p className="taf-equip-alerta">
            <AlertTriangle size={14} />
            {vencidosEscolhidos.length === 1
              ? "1 instrumento escolhido está com a validade vencida."
              : `${vencidosEscolhidos.length} instrumentos escolhidos estão com a validade vencida.`}
          </p>
        )}

        {escolhidos.length === 0 ? (
          <p className="taf-equip-vazio">
            Nenhum instrumento marcado. Escolha acima os que foram usados.
          </p>
        ) : (
          <ul className="taf-equip-escolhidos">
            {escolhidos.map((inst) => (
              <li
                key={inst.id}
                className={`taf-equip-chip${
                  inst.situacao.vencido ? " taf-equip-chip-vencido" : ""
                }`}
              >
                <span className="taf-equip-texto">
                  <span className="taf-equip-nome">
                    {inst.nome}
                    {inst.situacao.vencido && (
                      <span className="taf-equip-selo-vencido">VENCIDO</span>
                    )}
                  </span>
                  <span className="taf-equip-serie">
                    Nº Série: {inst.serie || "—"}
                    {inst.patrimonio ? ` · PAT. ${inst.patrimonio}` : ""}
                  </span>
                  <span
                    className={`taf-equip-validade taf-equip-validade-${inst.situacao.estado}`}
                  >
                    {inst.situacao.texto}
                  </span>
                </span>
                <button
                  type="button"
                  className="taf-equip-remover"
                  title="Tirar da lista"
                  aria-label={`Tirar ${inst.nome} da lista`}
                  onClick={() => onToggle(inst.id)}
                >
                  <X size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
