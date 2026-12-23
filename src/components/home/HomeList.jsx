import HomeFilters from "./HomeFilters";
import { useState } from "react";
import FichaCard from "./FichaCard";
import {
  FolderOpen,
  Plus,
  Calendar,
  Search,
  X,
  Trash2,
  ChevronDown,
  FileSpreadsheet,
  CheckCircle2,
} from "lucide-react";
import { getFichaStatus } from "../../utils/fichaStatus";
import { getColecaoStatus } from "../../utils/colecaoStatus";
import { partesTituloColecao } from "../../utils/colecaoTitulo";
import { useConfiguracoes } from "../../hooks/useConfiguracoes";

const TIPO_RELATORIO = {
  80: { label: "Ficha Fotográfica", ordem: 1 },
  50: { label: "TAF", ordem: 2 },
  10: { label: "Ficha de Produção", ordem: 3 },
};

function parseIndFicha(f) {
  const ind = f?.numeroInd ?? f?.dados?.numeroInd ?? f?.numero_ind ?? "";
  const partes = String(ind || "").split("-");
  return {
    base: parseInt(partes[0]?.replace(/\D/g, ""), 10) || 0,
    sufixo: parseInt(partes[1]?.replace(/\D/g, ""), 10) || 0,
  };
}

// 🆕 Compara duas fichas pelo IND (menor → maior)
function compararPorInd(a, b) {
  const pa = parseIndFicha(a);
  const pb = parseIndFicha(b);
  if (pa.base !== pb.base) return pa.base - pb.base;
  return pa.sufixo - pb.sufixo;
}

// 🆕 Tipo de relatório da ficha (80 = Fotográfica, 50 = TAF, 10 = Produção)
function tipoRelatorioDaFicha(f) {
  const op = String(f?.operacao || f?.dados?.operacao || "");
  return TIPO_RELATORIO[op] || { label: "Outro", ordem: 99 };
}

// 🆕 Agrupa por tipo de relatório e ordena cada grupo por IND
function agruparFichasPorTipoOrdenadas(fichas) {
  const grupos = new Map();

  for (const f of fichas) {
    const tipo = tipoRelatorioDaFicha(f);
    if (!grupos.has(tipo.label)) {
      grupos.set(tipo.label, { ordem: tipo.ordem, fichas: [] });
    }
    grupos.get(tipo.label).fichas.push(f);
  }

  // Ordena cada grupo pelo IND (menor → maior)
  for (const [label, g] of grupos) {
    g.fichas.sort(compararPorInd);
  }

  // Retorna os grupos na ordem definida (Fotográfica, TAF, Produção)
  return [...grupos.entries()].sort((a, b) => a[1].ordem - b[1].ordem);
}

function TituloComInd({ colecao, fichas, semNome }) {
  const { nome, etiqueta } = partesTituloColecao(colecao, fichas, semNome);
  return (
    <span className="colecao-card-projeto">
      <span className="colecao-card-nome">{nome}</span>
      {etiqueta && <span className="colecao-card-ind">- {etiqueta}</span>}
    </span>
  );
}

function getStatusColor(status) {
  const cores = {
    vazia: "var(--text-muted)",
    andamento: "#f59e0b",
    completa: "#22c55e",
    erro: "#ef4444",
  };
  return cores[status] || "var(--blue-accent)";
}

function getFichaStatusColor(status) {
  const cores = {
    empty: "var(--text-muted)",
    progress: "#eab308",
    done: "#22c55e",
    waiting: "#eab308",
    approved: "#22c55e",
    rejected: "#ef4444",
  };
  return cores[status] || "var(--blue-accent)";
}

export default function HomeList({
  mode = "fichas",
  colecoes = [],
  fichas = [],
  filteredFichas = [],
  showSearch,
  setShowSearch,
  searchTerm,
  setSearchTerm,
  filterType,
  setFilterType,
  filterStatus,
  setFilterStatus,
  user,
  listaUsuarios,
  onOpen,
  onDelete,
  onDeleteColecao,
  onToggleOperador,
  podeGerenciarOperadores,
  activeDropdownFichaId,
  setActiveDropdownFichaId,
  selectedFichas = [],
  toggleFichaSelection,
  onOpenColecao,
  onColecaoImportada,
  fichaPodeSerSelecionada = () => true,
}) {
  const [expandedColecaoId, setExpandedColecaoId] = useState(null);
  const [concluidasAberto, setConcluidasAberto] = useState(false);
  const { excluirFichaHabilitado } = useConfiguracoes();

  const isAdmin = user?.role === "admin";
  const podeExcluir =
    user?.username === "master" ||
    (excluirFichaHabilitado &&
      user?.permissoes?.includes("excluir_ficha") === true);

  if (mode === "colecoes") {
    const LIMITE_PREVIEW = 3;

    const rascunhos = colecoes.filter((col) => col.status === "rascunho");

    const ativas = [];
    const concluidas = [];
    colecoes.forEach((col) => {
      if (col.status === "rascunho") return;
      const fichasDaCol = fichas.filter((f) => f.colecao_id === col.id);
      if (getColecaoStatus(fichasDaCol) === "completa") {
        concluidas.push(col);
      } else {
        ativas.push(col);
      }
    });

    function renderColecaoCard(col) {
      const fichasDaCol = fichas.filter((f) => f.colecao_id === col.id);
      const isExpanded = expandedColecaoId === col.id;

      const grupos = agruparFichasPorTipoOrdenadas(fichasDaCol);
      const fichasOrdenadas = grupos.flatMap(([, g]) => g.fichas);

      const preview = isExpanded
        ? fichasOrdenadas
        : fichasOrdenadas.slice(0, LIMITE_PREVIEW);

      const resto = fichasDaCol.length - LIMITE_PREVIEW;
      const colecaoStatus = getColecaoStatus(fichasDaCol);

      const temTrabalhoEmAndamento = fichasDaCol.some((f) => f.sessao_ativa);

      const dataCriacao = col.created_at
        ? new Date(col.created_at).toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
        : null;

      return (
        <div
          key={col.id}
          className={`colecao-card ${colecaoStatus !== "vazia" ? `status-${colecaoStatus}` : ""}`}
          onClick={() => onOpenColecao(col)}
        >
          <div className="colecao-card-top">
            <div className="colecao-card-icon">
              <FolderOpen size={18} />
            </div>
            <div className="colecao-card-info">
              <div className="colecao-card-title">
                <TituloComInd colecao={col} fichas={fichasDaCol} />
                {temTrabalhoEmAndamento && (
                  <span
                    className="colecao-card-timer-badge"
                    title={`Em andamento: ${fichasDaCol
                      .filter((f) => f.sessao_ativa)
                      .map((f) => f.sessao_ativa.usuario)
                      .join(", ")}`}
                  >
                    ● em andamento
                  </span>
                )}
              </div>
              <div className="colecao-card-sub">
                {col.descricao ?? "Sem descrição"}
              </div>
            </div>

            <div className="colecao-card-actions">
              <div
                className="colecao-card-badge"
                style={{
                  color: getStatusColor(colecaoStatus),
                  borderColor: getStatusColor(colecaoStatus),
                }}
              >
                {fichasDaCol.length}{" "}
                {fichasDaCol.length === 1 ? "ficha" : "fichas"}
              </div>

              {onDeleteColecao && podeExcluir && (
                <button
                  className="colecao-card-delete-btn"
                  title={
                    fichasDaCol.length > 0
                      ? "Não é possível excluir: coleção possui fichas"
                      : "Excluir coleção"
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteColecao(e, col.id);
                  }}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="colecao-preview">
            {fichasDaCol.length === 0 ? (
              <div className="colecao-card-empty">
                <Plus size={13} /> Nenhuma ficha ainda
              </div>
            ) : (
              <>
                {preview.map((f) => (
                  <div key={f.dbId} className="preview-ficha">
                    <span
                      className="preview-ficha-dot"
                      style={{
                        background: getFichaStatusColor(getFichaStatus(f)),
                      }}
                    />
                    {f.nomeEquipamento ?? f.tipo ?? "Ficha"}
                  </div>
                ))}
                {resto > 0 && (
                  <div
                    className="preview-ficha-more"
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedColecaoId(isExpanded ? null : col.id);
                    }}
                  >
                    {isExpanded
                      ? "ver menos"
                      : `+${resto} ficha${resto > 1 ? "s" : ""}`}
                    <ChevronDown
                      size={12}
                      style={{
                        transform: isExpanded
                          ? "rotate(180deg)"
                          : "rotate(0deg)",
                        transition: "transform 0.2s ease",
                      }}
                    />
                  </div>
                )}
              </>
            )}
          </div>

          {dataCriacao && (
            <div className="colecao-card-date">
              <Calendar size={11} />
              Criada em {dataCriacao}
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="home-list animate-scaleIn">
        {isAdmin && rascunhos.length > 0 && (
          <div className="secao-rascunhos">
            <div className="home-list-header">
              <h2 className="home-list-title">Rascunhos</h2>
            </div>
            <div className="colecoes-grid">
              {rascunhos.map((col) => {
                const dataCriacao = col.created_at
                  ? new Date(col.created_at).toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : null;

                return (
                  <div
                    key={col.id}
                    className="colecao-card rascunho"
                    onClick={() => onOpenColecao(col)}
                  >
                    <div className="colecao-card-top">
                      <div className="colecao-card-icon">
                        <FileSpreadsheet size={18} />
                      </div>
                      <div className="colecao-card-info">
                        <div className="colecao-card-title">
                          <TituloComInd
                            colecao={col}
                            fichas={fichas}
                            semNome="Aguardando planilha"
                          />
                        </div>
                        <div className="colecao-card-sub">
                          {col.descricao ?? "Rascunho - aguardando Excel"}
                        </div>
                      </div>
                      <div className="colecao-card-actions">
                        <div
                          className="colecao-card-badge rascunho-badge"
                          style={{
                            color: "#f59e0b",
                            borderColor: "#f59e0b",
                          }}
                        >
                          Rascunho
                        </div>
                      </div>
                    </div>

                    <div className="colecao-preview">
                      <div className="colecao-card-empty">
                        <FileSpreadsheet size={13} /> Aguardando planilha Excel
                      </div>
                    </div>

                    {dataCriacao && (
                      <div className="colecao-card-date">
                        <Calendar size={11} />
                        Criado em {dataCriacao}
                      </div>
                    )}

                    <button
                      className="btn btn-primary btn-completar-rascunho"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenColecao(col);
                      }}
                    >
                      <FileSpreadsheet size={16} />
                      Completar Coleção
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="home-list-header">
          <div className="flex items-center gap-2">
            {!showSearch && (
              <h2 className="home-list-title" style={{ marginBottom: 0 }}>
                {rascunhos.length > 0
                  ? "Coleções em Andamento"
                  : "Coleções Recentes"}
              </h2>
            )}

            <div className={`search-container ${showSearch ? "active" : ""}`}>
              <button
                className="search-toggle-btn"
                onClick={() => {
                  setShowSearch((prev) => !prev);
                  if (showSearch) setSearchTerm("");
                }}
              >
                {showSearch ? <X size={18} /> : <Search size={18} />}
              </button>

              {showSearch && (
                <input
                  className="search-input animate-slideInRight"
                  type="text"
                  placeholder="Buscar coleção por cliente ou descrição..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  autoFocus
                />
              )}
            </div>
          </div>
        </div>

        {ativas.length === 0 ? (
          <div className="colecoes-empty">
            <p>Nenhuma coleção em andamento.</p>
            <small>Use o botão + para criar uma coleção para um cliente.</small>
          </div>
        ) : (
          <div className="colecoes-grid">
            {ativas.map((col) => renderColecaoCard(col))}
          </div>
        )}

        {concluidas.length > 0 && (
          <div className="concluidas-card">
            <button
              type="button"
              className="concluidas-toggle"
              onClick={() => setConcluidasAberto((v) => !v)}
              aria-expanded={concluidasAberto}
            >
              <ChevronDown
                size={18}
                style={{
                  transform: concluidasAberto
                    ? "rotate(180deg)"
                    : "rotate(0deg)",
                  transition: "transform 0.2s ease",
                }}
              />
              <CheckCircle2 size={18} style={{ color: "#22c55e" }} />
              <span>Concluídas</span>
              <span className="concluidas-count">{concluidas.length}</span>
            </button>

            {concluidasAberto && (
              <div className="colecoes-grid">
                {concluidas.map((col) => renderColecaoCard(col))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  const fichasOrdenadas = agruparFichasPorTipoOrdenadas(filteredFichas).flatMap(
    ([, g]) => g.fichas,
  );

  return (
    <div className="home-list animate-scaleIn">
      <HomeFilters
        showSearch={showSearch}
        setShowSearch={setShowSearch}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filterType={filterType}
        setFilterType={setFilterType}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
      />

      {filteredFichas.length === 0 ? (
        <div className="fichas-empty">
          Nenhuma ficha encontrada nesta coleção.
        </div>
      ) : (
        fichasOrdenadas.map((ficha, i) => (
          <FichaCard
            key={ficha.dbId}
            ficha={ficha}
            index={i}
            user={user}
            listaUsuarios={listaUsuarios}
            selected={selectedFichas.includes(ficha.dbId)}
            selectionOrder={selectedFichas.indexOf(ficha.dbId) + 1}
            onToggleSelection={toggleFichaSelection}
            onOpen={onOpen}
            onDelete={onDelete}
            onToggleOperador={onToggleOperador}
            podeGerenciarOperadores={podeGerenciarOperadores}
            activeDropdownFichaId={activeDropdownFichaId}
            setActiveDropdownFichaId={setActiveDropdownFichaId}
            disabledParaPdf={!fichaPodeSerSelecionada(ficha)}
          />
        ))
      )}
    </div>
  );
}
