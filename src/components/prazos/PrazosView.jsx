import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Download,
  Layers,
  Search,
  X,
} from "lucide-react";
import {
  campo,
  dataISO,
  diffDias,
  estadoFicha,
  hoje,
} from "../../utils/metricsHelpers";
import { etiquetaInd, tituloColecao } from "../../utils/colecaoTitulo";
import { entregarArquivo } from "../../native/arquivos";

const ETAPAS = {
  10: "Estrutura",
  50: "TAF",
  80: "Fotos",
  90: "Qualidade",
};

const ESTADO_LABEL = {
  nova: "Não iniciado",
  andamento: "Em andamento",
  concluida: "Concluído",
  reprovada: "Reprovado",
};

const PRAZO_ATENCAO_DIAS = 7;

function formatarData(valor) {
  const data = dataISO(valor);
  if (!data) return "—";
  return data.toLocaleDateString("pt-BR");
}

function textoPrazo(dias, concluido) {
  if (concluido) return "—";
  if (dias === null || dias === undefined) return "Sem data";
  if (dias < 0) {
    const n = Math.abs(dias);
    return `${n} dia${n !== 1 ? "s" : ""} de atraso`;
  }
  if (dias === 0) return "Entrega hoje";
  return `Faltam ${dias} dia${dias !== 1 ? "s" : ""}`;
}

function classePrazo(dias, concluido) {
  if (concluido) return "ok";
  if (dias === null || dias === undefined) return "neutro";
  if (dias < 0) return "atrasado";
  if (dias <= PRAZO_ATENCAO_DIAS) return "atencao";
  return "neutro";
}

function montarLinhas(fichas, colecoes) {
  const porId = new Map(
    (Array.isArray(colecoes) ? colecoes : []).map((c) => [String(c.id), c]),
  );
  const agora = hoje();

  return (Array.isArray(fichas) ? fichas : []).map((ficha) => {
    const colecao =
      ficha?.colecao || porId.get(String(ficha?.colecao_id)) || null;
    const estado = estadoFicha(ficha);
    const concluido = estado === "concluida";
    const termino = campo(ficha, "dataTermino");
    const dias = concluido ? null : diffDias(agora, dataISO(termino));
    const sessao = campo(ficha, "sessao_ativa");

    return {
      id: ficha?.dbId ?? ficha?.id,
      ind: String(campo(ficha, "numeroInd") ?? "").trim(),
      projeto: colecao
        ? tituloColecao(colecao, [ficha])
        : String(campo(ficha, "cliente") ?? "").trim(),
      indProjeto: etiquetaInd(colecao, [ficha]),
      painel: String(campo(ficha, "nomeEquipamento") ?? "").trim(),
      tag: String(campo(ficha, "tag") ?? "").trim(),
      etapa: ETAPAS[String(campo(ficha, "operacao"))] || "—",
      inicio: campo(ficha, "dataInicio"),
      termino,
      dias,
      concluido,
      estado,
      quem: sessao?.usuario || "",
    };
  });
}

function baixarCsv(linhas) {
  const cabecalho = [
    "IND",
    "Projeto",
    "Painel",
    "Etapa",
    "Inicio",
    "Entrega",
    "Prazo",
    "Status",
  ];
  const corpo = linhas.map((l) => [
    l.ind,
    l.projeto,
    l.painel,
    l.etapa,
    formatarData(l.inicio),
    formatarData(l.termino),
    textoPrazo(l.dias, l.concluido),
    ESTADO_LABEL[l.estado] || l.estado,
  ]);

  const escapar = (v) => `"${String(v ?? "").split('"').join('""')}"`;
  const texto = [cabecalho, ...corpo]
    .map((linha) => linha.map(escapar).join(";"))
    .join("\r\n");

  const blob = new Blob([`﻿${texto}`], {
    type: "text/csv;charset=utf-8",
  });
  const nome = `Paineis ${new Date().toLocaleDateString("pt-BR").split("/").join("-")}.csv`;

  entregarArquivo(blob, nome).then((entregue) => {
    if (entregue) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nome;
    a.click();
    URL.revokeObjectURL(url);
  });
}

export default function PrazosView({ fichas = [], colecoes = [], onOpen }) {
  const [busca, setBusca] = useState("");
  const [projeto, setProjeto] = useState("todos");
  const [recorte, setRecorte] = useState("todos");
  const [ordem, setOrdem] = useState({ coluna: "termino", crescente: true });

  const linhas = useMemo(
    () => montarLinhas(fichas, colecoes),
    [fichas, colecoes],
  );

  const projetos = useMemo(() => {
    const vistos = new Set();
    for (const l of linhas) {
      if (l.projeto) vistos.add(l.projeto);
    }
    return [...vistos].sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [linhas]);

  const resumo = useMemo(() => {
    let andamento = 0;
    let atrasados = 0;
    let semana = 0;
    let concluidos = 0;
    for (const l of linhas) {
      if (l.concluido) concluidos++;
      else if (l.estado === "andamento") andamento++;
      if (!l.concluido && l.dias !== null && l.dias !== undefined) {
        if (l.dias < 0) atrasados++;
        else if (l.dias <= PRAZO_ATENCAO_DIAS) semana++;
      }
    }
    return { total: linhas.length, andamento, atrasados, semana, concluidos };
  }, [linhas]);

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    const base = linhas.filter((l) => {
      if (projeto !== "todos" && l.projeto !== projeto) return false;

      if (recorte === "andamento" && l.estado !== "andamento") return false;
      if (recorte === "atrasados" && !(!l.concluido && l.dias < 0)) return false;
      if (
        recorte === "semana" &&
        !(!l.concluido && l.dias >= 0 && l.dias <= PRAZO_ATENCAO_DIAS)
      ) {
        return false;
      }
      if (recorte === "concluidos" && !l.concluido) return false;

      if (!termo) return true;
      return [l.ind, l.projeto, l.indProjeto, l.painel, l.tag, l.etapa].some(
        (texto) => String(texto ?? "").toLowerCase().includes(termo),
      );
    });

    const fator = ordem.crescente ? 1 : -1;
    return [...base].sort((a, b) => {
      if (ordem.coluna === "termino" && a.concluido !== b.concluido) {
        return a.concluido ? 1 : -1;
      }
      if (ordem.coluna === "termino" || ordem.coluna === "inicio") {
        const va = dataISO(a[ordem.coluna]);
        const vb = dataISO(b[ordem.coluna]);
        if (!va && !vb) return 0;
        if (!va) return 1;
        if (!vb) return -1;
        return (va - vb) * fator;
      }
      return (
        String(a[ordem.coluna] ?? "").localeCompare(
          String(b[ordem.coluna] ?? ""),
          "pt-BR",
          { numeric: true },
        ) * fator
      );
    });
  }, [linhas, busca, projeto, recorte, ordem]);

  function ordenarPor(coluna) {
    setOrdem((atual) =>
      atual.coluna === coluna
        ? { coluna, crescente: !atual.crescente }
        : { coluna, crescente: true },
    );
  }

  function seta(coluna) {
    if (ordem.coluna !== coluna) return "";
    return ordem.crescente ? " ↑" : " ↓";
  }

  const cartoes = [
    { chave: "todos", titulo: "Painéis", valor: resumo.total, Icone: Layers },
    {
      chave: "andamento",
      titulo: "Em andamento",
      valor: resumo.andamento,
      Icone: CalendarClock,
    },
    {
      chave: "atrasados",
      titulo: "Atrasados",
      valor: resumo.atrasados,
      Icone: AlertTriangle,
    },
    {
      chave: "semana",
      titulo: `Entrega em ${PRAZO_ATENCAO_DIAS} dias`,
      valor: resumo.semana,
      Icone: CalendarClock,
    },
    {
      chave: "concluidos",
      titulo: "Concluídos",
      valor: resumo.concluidos,
      Icone: CheckCircle2,
    },
  ];

  return (
    <div className="prazos-tela">
      <div className="prazos-cabecalho">
        <h2 className="prazos-titulo">Painéis e prazos</h2>
        <button
          type="button"
          className="prazos-exportar"
          onClick={() => baixarCsv(filtradas)}
          disabled={filtradas.length === 0}
        >
          <Download size={14} /> Excel
        </button>
      </div>

      <div className="prazos-cartoes">
        {cartoes.map(({ chave, titulo, valor, Icone }) => (
          <button
            key={chave}
            type="button"
            className={`prazos-cartao ${chave} ${recorte === chave ? "ativo" : ""}`}
            onClick={() => setRecorte(chave)}
          >
            <Icone size={15} />
            <span className="prazos-cartao-valor">{valor}</span>
            <span className="prazos-cartao-titulo">{titulo}</span>
          </button>
        ))}
      </div>

      <div className="prazos-filtros">
        <div className="prazos-busca">
          <Search size={15} />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por IND, painel, projeto ou TAG"
          />
          {busca && (
            <button
              type="button"
              className="prazos-limpar"
              onClick={() => setBusca("")}
            >
              <X size={14} />
            </button>
          )}
        </div>

        <select value={projeto} onChange={(e) => setProjeto(e.target.value)}>
          <option value="todos">Todos os projetos</option>
          {projetos.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div className="prazos-contagem">
        {filtradas.length}{" "}
        {filtradas.length === 1 ? "painel listado" : "painéis listados"}
      </div>

      {filtradas.length === 0 ? (
        <div className="prazos-vazio">Nenhum painel com esses filtros.</div>
      ) : (
        <>
          <div className="prazos-tabela-caixa">
            <table className="prazos-tabela">
              <thead>
                <tr>
                  <th onClick={() => ordenarPor("ind")}>IND{seta("ind")}</th>
                  <th onClick={() => ordenarPor("projeto")}>
                    Projeto{seta("projeto")}
                  </th>
                  <th onClick={() => ordenarPor("painel")}>
                    Painel{seta("painel")}
                  </th>
                  <th onClick={() => ordenarPor("etapa")}>
                    Etapa{seta("etapa")}
                  </th>
                  <th onClick={() => ordenarPor("inicio")}>
                    Início{seta("inicio")}
                  </th>
                  <th onClick={() => ordenarPor("termino")}>
                    Entrega{seta("termino")}
                  </th>
                  <th>Prazo</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtradas.map((l) => (
                  <tr
                    key={l.id}
                    className={onOpen ? "clicavel" : ""}
                    onClick={() => onOpen?.(l.id)}
                  >
                    <td className="prazos-ind">{l.ind || "—"}</td>
                    <td>{l.projeto || "—"}</td>
                    <td>
                      {l.painel || "—"}
                      {l.tag && <span className="prazos-tag">{l.tag}</span>}
                    </td>
                    <td>{l.etapa}</td>
                    <td>{formatarData(l.inicio)}</td>
                    <td>{formatarData(l.termino)}</td>
                    <td>
                      <span
                        className={`prazos-prazo ${classePrazo(l.dias, l.concluido)}`}
                      >
                        {textoPrazo(l.dias, l.concluido)}
                      </span>
                    </td>
                    <td>
                      <span className={`prazos-estado ${l.estado}`}>
                        {ESTADO_LABEL[l.estado] || l.estado}
                      </span>
                      {l.quem && <span className="prazos-quem">· {l.quem}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="prazos-cards">
            {filtradas.map((l) => (
              <div
                key={l.id}
                className={`prazos-card ${classePrazo(l.dias, l.concluido)}`}
                onClick={() => onOpen?.(l.id)}
              >
                <div className="prazos-card-topo">
                  <strong>{l.ind || "—"}</strong>
                  <span className={`prazos-estado ${l.estado}`}>
                    {ESTADO_LABEL[l.estado] || l.estado}
                  </span>
                </div>
                <div className="prazos-card-painel">{l.painel || "—"}</div>
                <div className="prazos-card-projeto">{l.projeto || "—"}</div>
                <div className="prazos-card-rodape">
                  <span>{l.etapa}</span>
                  <span>Entrega {formatarData(l.termino)}</span>
                </div>
                <div
                  className={`prazos-prazo ${classePrazo(l.dias, l.concluido)}`}
                >
                  {textoPrazo(l.dias, l.concluido)}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
