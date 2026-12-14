import { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Search,
  Trash2,
  Undo2,
} from "lucide-react";
import { LOGO_BASE64 } from "../print/logoBase64";
import {
  AVISO_DIAS,
  criarInstrumento,
  excluirInstrumento,
  formatarData,
  salvarInstrumento,
  situacaoValidade,
  useInstrumentosTaf,
} from "../../data/instrumentosTaf";

const NOVO_VAZIO = { nome: "", serie: "", patrimonio: "", validade: "" };
const TITULO_FOLHA = "Lista de Instrumentos TAF";
const CAMPOS = ["nome", "serie", "patrimonio", "validade"];

function semAcento(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function esc(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function agoraPorExtenso() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} às ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function montarHtmlImpressao(itens, resumo, aviso) {
  const linhas = itens
    .map((inst, i) => {
      const s = inst.situacao;
      return `<tr class="l-${s.estado}">
        <td class="n">${i + 1}</td>
        <td class="nome">${esc(inst.nome)}</td>
        <td>${esc(inst.serie) || "—"}</td>
        <td>${esc(inst.patrimonio) || "—"}</td>
        <td class="meio">${s.validade ? esc(formatarData(s.validade)) : "—"}</td>
        <td class="meio situacao">${esc(s.estado === "sem-validade" ? "Sem validade" : s.texto)}</td>
      </tr>`;
    })
    .join("\n");

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>${TITULO_FOLHA}</title>
<style>
  @page { size: A4 portrait; margin: 12mm 10mm 14mm 10mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: Arial, Helvetica, sans-serif;
    color: #111827;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  header { display: flex; align-items: center; gap: 14px; border-bottom: 2px solid #1A4B50; padding-bottom: 8px; }
  header img { height: 48px; width: auto; }
  .titulo { flex: 1; }
  .titulo h1 { margin: 0; font-size: 18pt; letter-spacing: 0.3px; color: #1A4B50; }
  .titulo p { margin: 2px 0 0; font-size: 8pt; color: #4b5563; }
  .resumo { display: flex; gap: 6px; flex-wrap: wrap; margin: 10px 0 8px; }
  .resumo span { font-size: 8pt; font-weight: 700; border: 1px solid #cbd5e1; border-radius: 999px; padding: 3px 9px; }
  .resumo .vencidos { color: #b91c1c; border-color: #b91c1c; }
  .resumo .perto { color: #b45309; border-color: #b45309; }
  .aviso { margin: 0 0 8px; font-size: 8pt; color: #4b5563; }
  table { width: 100%; border-collapse: collapse; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  th {
    font-size: 7.5pt; text-transform: uppercase; letter-spacing: 0.4px;
    text-align: left; background: #eef2f4; color: #1A4B50;
    border: 1px solid #cbd5e1; padding: 5px 6px;
  }
  td { font-size: 8.5pt; border: 1px solid #d7dde3; padding: 4px 6px; }
  td.n { width: 22px; text-align: center; color: #6b7280; }
  td.nome { font-weight: 700; }
  td.meio { text-align: center; white-space: nowrap; }
  tbody tr:nth-child(even) td { background: #f8fafc; }
  tr.l-vencido td { color: #b91c1c; }
  tr.l-vencido td.situacao { font-weight: 800; }
  tr.l-vence-perto td.situacao { color: #b45309; font-weight: 700; }
  footer { margin-top: 10px; display: flex; justify-content: space-between; font-size: 7.5pt; color: #6b7280; }
  .assinatura { margin-top: 18px; display: flex; gap: 40px; }
  .assinatura div { flex: 1; border-top: 1px solid #9ca3af; padding-top: 4px; font-size: 8pt; color: #4b5563; text-align: center; }
</style>
</head>
<body>
  <header>
    <img src="${LOGO_BASE64}" alt="IndusPower" />
    <div class="titulo">
      <h1>${TITULO_FOLHA}</h1>
      <p>Gestor de Fichas · emitida em ${esc(agoraPorExtenso())}</p>
    </div>
  </header>

  <div class="resumo">
    <span>${resumo.total} na lista</span>
    <span class="vencidos">${resumo.vencidos} vencidos</span>
    <span class="perto">${resumo.perto} vencendo em até ${AVISO_DIAS} dias</span>
    <span>${resumo.sem} sem validade</span>
  </div>

  ${aviso ? `<p class="aviso">${esc(aviso)}</p>` : ""}

  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>Instrumento</th>
        <th>Nº de série</th>
        <th>Patrimônio</th>
        <th>Validade</th>
        <th>Situação</th>
      </tr>
    </thead>
    <tbody>
      ${linhas || '<tr><td colspan="6">Nenhum instrumento na lista.</td></tr>'}
    </tbody>
  </table>

  <div class="assinatura">
    <div>Conferido por</div>
    <div>Data</div>
  </div>

  <footer>
    <span>INDUSPOWER · Gestor de Fichas</span>
    <span>${TITULO_FOLHA}</span>
  </footer>

  <script>
    window.addEventListener("load", function () {
      setTimeout(function () { window.print(); }, 300);
    });
  <\/script>
</body>
</html>`;
}

export default function TafInstrumentosPanel() {
  const { instrumentos, carregando, erro: erroLista, recarregar } =
    useInstrumentosTaf();

  const [rascunhos, setRascunhos] = useState({});
  const [salvandoId, setSalvandoId] = useState("");
  const [novo, setNovo] = useState(NOVO_VAZIO);
  const [criando, setCriando] = useState(false);
  const [aviso, setAviso] = useState(null);
  const [busca, setBusca] = useState("");
  const [soProblemas, setSoProblemas] = useState(false);
  const [destaque, setDestaque] = useState("");

  const campos = useRef({});
  const relogioDestaque = useRef(null);

  const lista = useMemo(
    () =>
      instrumentos.map((inst) => ({ ...inst, situacao: situacaoValidade(inst) })),
    [instrumentos],
  );

  const resumo = useMemo(
    () => ({
      total: lista.length,
      vencidos: lista.filter((i) => i.situacao.estado === "vencido").length,
      perto: lista.filter((i) => i.situacao.estado === "vence-perto").length,
      sem: lista.filter((i) => i.situacao.estado === "sem-validade").length,
    }),
    [lista],
  );

  const filtrada = useMemo(() => {
    const termo = semAcento(busca).trim();
    return lista.filter((inst) => {
      if (soProblemas && inst.situacao.estado === "ok") return false;
      if (!termo) return true;
      return semAcento(
        `${inst.nome} ${inst.serie} ${inst.patrimonio}`,
      ).includes(termo);
    });
  }, [lista, busca, soProblemas]);

  function chave(id, campo) {
    return `${id}:${campo}`;
  }

  function valorDe(inst, campo) {
    const rascunho = rascunhos[inst.id];
    return rascunho ? rascunho[campo] : inst[campo] || "";
  }

  function sujo(inst) {
    const rascunho = rascunhos[inst.id];
    if (!rascunho) return false;
    return CAMPOS.some((campo) => (rascunho[campo] || "") !== (inst[campo] || ""));
  }

  function mudar(inst, campo, valor) {
    setRascunhos((atual) => {
      const base =
        atual[inst.id] ||
        CAMPOS.reduce((obj, nome) => ({ ...obj, [nome]: inst[nome] || "" }), {});
      return { ...atual, [inst.id]: { ...base, [campo]: valor } };
    });
  }

  function desfazer(id) {
    setRascunhos((atual) => {
      const copia = { ...atual };
      delete copia[id];
      return copia;
    });
    if (aviso?.id === id) setAviso(null);
  }

  function irAteOCampo() {
    if (!aviso?.id || !aviso?.campo) return;
    const alvo = campos.current[chave(aviso.id, aviso.campo)];
    if (!alvo) return;
    alvo.scrollIntoView({ behavior: "smooth", block: "center" });
    alvo.focus();
    if (typeof alvo.select === "function") alvo.select();
    setDestaque(chave(aviso.id, aviso.campo));
    clearTimeout(relogioDestaque.current);
    relogioDestaque.current = setTimeout(() => setDestaque(""), 2600);
  }

  function erroDe(err, id, campoPadrao) {
    setAviso({
      tipo: "erro",
      mensagem: err?.message || "Não deu para salvar.",
      id,
      campo: err?.campo || campoPadrao || "",
    });
  }

  async function salvar(inst) {
    const rascunho = rascunhos[inst.id];
    if (!rascunho) return;

    if (!rascunho.nome.trim()) {
      setAviso({
        tipo: "erro",
        mensagem: "O instrumento precisa de um nome.",
        id: inst.id,
        campo: "nome",
      });
      return;
    }

    setSalvandoId(inst.id);
    try {
      const salvo = await salvarInstrumento(inst.id, {
        nome: rascunho.nome,
        serie: rascunho.serie,
        patrimonio: rascunho.patrimonio,
        validade: rascunho.validade,
      });
      desfazer(inst.id);
      setAviso({
        tipo: "ok",
        mensagem: `${salvo.nome} salvo.`,
        id: "",
        campo: "",
      });
    } catch (err) {
      console.error("[Instrumentos TAF] erro ao salvar:", err);
      erroDe(err, inst.id, "validade");
    } finally {
      setSalvandoId("");
    }
  }

  async function adicionar() {
    if (!novo.nome.trim()) {
      setAviso({
        tipo: "erro",
        mensagem: "Escreva o nome do instrumento para cadastrar.",
        id: "novo",
        campo: "nome",
      });
      const alvo = campos.current[chave("novo", "nome")];
      alvo?.focus();
      return;
    }

    setCriando(true);
    try {
      const criado = await criarInstrumento(novo);
      setNovo(NOVO_VAZIO);
      setAviso({
        tipo: "ok",
        mensagem: `${criado.nome} entrou na lista da TAF.`,
        id: "",
        campo: "",
      });
    } catch (err) {
      console.error("[Instrumentos TAF] erro ao cadastrar:", err);
      erroDe(err, "novo", "nome");
    } finally {
      setCriando(false);
    }
  }

  async function apagar(inst) {
    const certeza = window.confirm(
      `Tirar "${inst.nome}" da lista de instrumentos da TAF?\n\n` +
        "Só dá para apagar instrumento que nenhuma ficha usou.",
    );
    if (!certeza) return;

    setSalvandoId(inst.id);
    try {
      await excluirInstrumento(inst.id);
      desfazer(inst.id);
      setAviso({
        tipo: "ok",
        mensagem: `${inst.nome} saiu da lista.`,
        id: "",
        campo: "",
      });
    } catch (err) {
      console.error("[Instrumentos TAF] erro ao apagar:", err);
      erroDe(err, inst.id, "");
    } finally {
      setSalvandoId("");
    }
  }

  function imprimir() {
    const filtroAtivo = busca.trim() || soProblemas;
    const partes = [];
    if (filtroAtivo) {
      partes.push(
        `Folha com o filtro da tela: ${filtrada.length} de ${lista.length} instrumentos${
          busca.trim() ? ` (procura por "${busca.trim()}")` : ""
        }${soProblemas ? " · só vencidos, vencendo ou sem validade" : ""}.`,
      );
    }
    if (Object.keys(rascunhos).length > 0) {
      partes.push("Há alteração ainda não salva na tela: a folha sai com o que está gravado.");
    }

    const janela = window.open("", "_blank", "width=900,height=1200");
    if (!janela) {
      setAviso({
        tipo: "erro",
        mensagem: "O navegador bloqueou a janela de impressão. Libere os pop-ups deste endereço e tente de novo.",
        id: "",
        campo: "",
      });
      return;
    }

    janela.document.open();
    janela.document.write(montarHtmlImpressao(filtrada, resumo, partes.join(" ")));
    janela.document.close();
    janela.focus();
  }

  function guardarCampo(id, campo) {
    return (el) => {
      if (el) campos.current[chave(id, campo)] = el;
      else delete campos.current[chave(id, campo)];
    };
  }

  function classeCampo(id, campo) {
    return `taf-inst-campo${
      destaque === chave(id, campo) ? " taf-inst-campo-destaque" : ""
    }`;
  }

  return (
    <div className="taf-inst-wrap">
      <section className="admin-card">
        <div className="admin-card-header">
          <div className="card-icon">
            <CalendarClock size={18} />
          </div>
          <h3 className="text-md font-bold">Validade dos instrumentos</h3>
          <button
            type="button"
            className="taf-inst-recarregar"
            onClick={recarregar}
            disabled={carregando}
            title="Buscar a lista de novo"
          >
            <RefreshCw size={14} />
            {carregando ? "Atualizando…" : "Atualizar"}
          </button>
        </div>

        <p className="taf-inst-explica">
          A ficha de TAF lê esta lista. Instrumento com a validade vencida{" "}
          <strong>continua aparecendo</strong> na lista suspensa da ficha, só sai
          em vermelho e escrito VENCIDO. Vence hoje ainda vale; o aviso de
          "vence em breve" começa {AVISO_DIAS} dias antes.
        </p>

        <div className="taf-inst-resumo">
          <span className="taf-inst-conta">
            <b>{resumo.total}</b> na lista
          </span>
          <span className="taf-inst-conta taf-inst-conta-vencido">
            <b>{resumo.vencidos}</b> vencidos
          </span>
          <span className="taf-inst-conta taf-inst-conta-perto">
            <b>{resumo.perto}</b> vencendo em até {AVISO_DIAS} dias
          </span>
          <span className="taf-inst-conta">
            <b>{resumo.sem}</b> sem validade
          </span>
        </div>

        {erroLista && <p className="taf-inst-aviso-rede">{erroLista}</p>}

        {aviso && (
          <div
            className={`taf-inst-faixa taf-inst-faixa-${aviso.tipo}`}
            role="status"
          >
            <span className="taf-inst-faixa-texto">
              {aviso.tipo === "erro" && <AlertTriangle size={14} />}
              {aviso.mensagem}
            </span>
            {aviso.tipo === "erro" && aviso.id && aviso.campo && (
              <button
                type="button"
                className="taf-inst-faixa-ir"
                onClick={irAteOCampo}
              >
                Ir até o campo
              </button>
            )}
            <button
              type="button"
              className="taf-inst-faixa-fechar"
              onClick={() => setAviso(null)}
              aria-label="Fechar aviso"
            >
              ×
            </button>
          </div>
        )}
      </section>

      <section className="admin-card">
        <div className="admin-card-header">
          <div className="card-icon">
            <Plus size={18} />
          </div>
          <h3 className="text-md font-bold">Cadastrar instrumento novo</h3>
        </div>

        <div className="taf-inst-novo">
          <label className="taf-inst-label taf-inst-label-largo">
            Instrumento
            <input
              ref={guardarCampo("novo", "nome")}
              className={classeCampo("novo", "nome")}
              value={novo.nome}
              placeholder="TORQUÍMETRO - GEDORE TQ-04"
              onChange={(e) => setNovo({ ...novo, nome: e.target.value })}
            />
          </label>
          <label className="taf-inst-label">
            Nº de série
            <input
              ref={guardarCampo("novo", "serie")}
              className={classeCampo("novo", "serie")}
              value={novo.serie}
              placeholder="R68900101"
              onChange={(e) => setNovo({ ...novo, serie: e.target.value })}
            />
          </label>
          <label className="taf-inst-label taf-inst-label-curto">
            Patrimônio
            <input
              ref={guardarCampo("novo", "patrimonio")}
              className={classeCampo("novo", "patrimonio")}
              value={novo.patrimonio}
              placeholder="116"
              onChange={(e) => setNovo({ ...novo, patrimonio: e.target.value })}
            />
          </label>
          <label className="taf-inst-label taf-inst-label-curto">
            Validade
            <input
              ref={guardarCampo("novo", "validade")}
              className={classeCampo("novo", "validade")}
              type="date"
              value={novo.validade}
              onChange={(e) => setNovo({ ...novo, validade: e.target.value })}
            />
          </label>
          <button
            type="button"
            className="taf-inst-botao taf-inst-botao-criar"
            onClick={adicionar}
            disabled={criando}
          >
            <Plus size={15} />
            {criando ? "Cadastrando…" : "Cadastrar"}
          </button>
        </div>
        <p className="taf-inst-dica">
          O nome é gravado em caixa alta, como sai na folha impressa. Sem
          validade cadastrada o instrumento nunca vence.
        </p>
      </section>

      <section className="admin-card">
        <div className="admin-card-header">
          <div className="card-icon">
            <Search size={18} />
          </div>
          <h3 className="text-md font-bold">Lista da TAF</h3>
          <div className="taf-inst-filtros">
            <button
              type="button"
              className="taf-inst-botao taf-inst-imprimir"
              onClick={imprimir}
              title="Imprimir a Lista de Instrumentos TAF"
            >
              <Printer size={14} />
              Imprimir
            </button>
            <input
              className="taf-inst-busca"
              value={busca}
              placeholder="Procurar por nome, série ou patrimônio"
              onChange={(e) => setBusca(e.target.value)}
            />
            <label className="taf-inst-check">
              <input
                type="checkbox"
                checked={soProblemas}
                onChange={(e) => setSoProblemas(e.target.checked)}
              />
              Só vencidos, vencendo ou sem validade
            </label>
          </div>
        </div>

        {filtrada.length === 0 ? (
          <p className="taf-inst-vazio">
            {lista.length === 0
              ? "A lista ainda não carregou."
              : "Nenhum instrumento com esse filtro."}
          </p>
        ) : (
          <ul className="taf-inst-lista">
            {filtrada.map((inst) => {
              const alterado = sujo(inst);
              const ocupado = salvandoId === inst.id;

              return (
                <li
                  key={inst.id}
                  className={`taf-inst-linha taf-inst-linha-${inst.situacao.estado}${
                    alterado ? " taf-inst-linha-alterada" : ""
                  }`}
                >
                  <div className="taf-inst-campos">
                    <label className="taf-inst-label taf-inst-label-largo">
                      Instrumento
                      <input
                        ref={guardarCampo(inst.id, "nome")}
                        className={classeCampo(inst.id, "nome")}
                        value={valorDe(inst, "nome")}
                        onChange={(e) => mudar(inst, "nome", e.target.value)}
                      />
                    </label>
                    <label className="taf-inst-label">
                      Nº de série
                      <input
                        ref={guardarCampo(inst.id, "serie")}
                        className={classeCampo(inst.id, "serie")}
                        value={valorDe(inst, "serie")}
                        onChange={(e) => mudar(inst, "serie", e.target.value)}
                      />
                    </label>
                    <label className="taf-inst-label taf-inst-label-curto">
                      Patrimônio
                      <input
                        ref={guardarCampo(inst.id, "patrimonio")}
                        className={classeCampo(inst.id, "patrimonio")}
                        value={valorDe(inst, "patrimonio")}
                        onChange={(e) =>
                          mudar(inst, "patrimonio", e.target.value)
                        }
                      />
                    </label>
                    <label className="taf-inst-label taf-inst-label-curto">
                      Validade
                      <input
                        ref={guardarCampo(inst.id, "validade")}
                        className={classeCampo(inst.id, "validade")}
                        type="date"
                        value={valorDe(inst, "validade")}
                        onChange={(e) =>
                          mudar(inst, "validade", e.target.value)
                        }
                      />
                    </label>
                  </div>

                  <div className="taf-inst-lado">
                    <span
                      className={`taf-inst-selo taf-inst-selo-${inst.situacao.estado}`}
                    >
                      {inst.situacao.estado === "vencido"
                        ? "VENCIDO"
                        : inst.situacao.curto}
                    </span>

                    <div className="taf-inst-acoes">
                      <button
                        type="button"
                        className="taf-inst-botao taf-inst-botao-salvar"
                        onClick={() => salvar(inst)}
                        disabled={!alterado || ocupado}
                      >
                        <Save size={14} />
                        {ocupado ? "Salvando…" : "Salvar"}
                      </button>
                      <button
                        type="button"
                        className="taf-inst-botao"
                        onClick={() => desfazer(inst.id)}
                        disabled={!alterado || ocupado}
                        title="Voltar ao que está gravado"
                      >
                        <Undo2 size={14} />
                        Desfazer
                      </button>
                      <button
                        type="button"
                        className="taf-inst-botao taf-inst-botao-apagar"
                        onClick={() => apagar(inst)}
                        disabled={ocupado}
                        title="Tirar da lista"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {inst.atualizadoPor && (
                      <span className="taf-inst-quem">
                        Última alteração: {inst.atualizadoPor}
                        {inst.atualizadoEm
                          ? ` · ${formatarData(inst.atualizadoEm.slice(0, 10))} ${inst.atualizadoEm.slice(11, 16)}`
                          : ""}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
