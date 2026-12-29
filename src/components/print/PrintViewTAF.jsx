import { Fragment, useLayoutEffect } from "react";
import { useInstrumentosTaf } from "../../data/instrumentosTaf";
import { getPainelVerificacaoItems } from "../../data/painelTemplates";
import "./taf-impressao/taf-impressao.css";
import { usarRecursosTaf } from "./taf-impressao/recursosTaf";
import { semUsuariosOcultos } from "../../utils/usuarioOculto";

const DATA_VAZIA = "__ / __ / ____";

function formatarData(valor) {
  if (!valor) return "";
  const s = String(valor);
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return iso ? `${iso[3]}/${iso[2]}/${iso[1]}` : s;
}

function Campo({ rotulo, valor, data = false, className = "" }) {
  const texto = data ? formatarData(valor) : valor;
  return (
    <div className={`taf2-campo ${className}`}>
      <label>{rotulo}</label>
      {texto ? (
        <span className="taf2-valor">{texto}</span>
      ) : data ? (
        <span className="taf2-data-vazia">{DATA_VAZIA}</span>
      ) : null}
    </div>
  );
}

function Check({ marcado }) {
  return <i className={`taf2-check ${marcado ? "marcado" : ""}`} />;
}

function Aplicavel({ naoAplicavel }) {
  return (
    <div className="taf2-aplica">
      <span>
        <Check marcado={!naoAplicavel} />
        Aplicável
      </span>
      <span>
        <Check marcado={!!naoAplicavel} />
        Não aplicável
      </span>
    </div>
  );
}

function Medida({ rotulo, valor, className = "" }) {
  return (
    <div className={`taf2-medida ${className}`}>
      <label>{rotulo}</label>
      <span className="taf2-caixa">{valor || ""}</span>
    </div>
  );
}

function Assinatura({ titulo, assinatura }) {
  const a = assinatura || {};
  return (
    <div>
      <div className="taf2-assin-area">
        {a.dataUrl ? <img src={a.dataUrl} alt="Assinatura" /> : null}
      </div>
      <div className="taf2-assin-linha">
        <b>{titulo}</b>
        {a.nome ? (
          <span className="taf2-quem">
            {a.nome}
            {a.data ? ` · ${formatarData(a.data)}` : ""}
          </span>
        ) : (
          <span>Nome e assinatura</span>
        )}
      </div>
    </div>
  );
}

function Outro() {
  return (
    <div className="taf2-equip-item">
      <Check />
      <span className="taf2-outro">
        Outro: <i />
      </span>
    </div>
  );
}

export default function PrintViewTAF({ ficha, op, isBook = false }) {
  const taf = ficha.tafData || {};
  const megger = taf.megger || {};
  const hiPot = taf.hiPot || {};
  const assinaturas = ficha.assinaturas || {};
  const usados = new Set(taf.instrumentosSelecionados || []);

  const { instrumentos: listaInstrumentos } = useInstrumentosTaf();

  const instrumentos = usados.size
    ? listaInstrumentos.filter((inst) => usados.has(inst.id))
    : listaInstrumentos;
  const idCurto = String(ficha.id ?? "").slice(0, 8).toUpperCase();

  const itensFolha = ficha.tipoPainel
    ? getPainelVerificacaoItems(ficha.tipoPainel)
    : op?.items || [];
  const respostaPorId = new Map(
    (ficha.items || []).map((i) => [String(i.id ?? ""), i.resultado]),
  );

  const metade = Math.ceil(itensFolha.length / 2);
  const colunasItens = [
    itensFolha.slice(0, metade),
    itensFolha.slice(metade),
  ].filter((c) => c.length);

  useLayoutEffect(() => usarRecursosTaf(), []);

  return (
    <div
      className={
        isBook ? "print-view-root taf2" : "print-view-root print-only taf2"
      }
    >
      <header className="taf2-topo">
        <div className="taf2-logo-ip" role="img" aria-label="IndusPower" />
        <div className="taf2-titulo">
          <div className="taf2-sobre">Formulário</div>
          <h1>Ficha de TAF</h1>
          <div className="taf2-sub">
            Energização e testes &nbsp;·&nbsp; Cabeamento / Comissionamento
          </div>
        </div>
        <div className="taf2-id">
          <div className="taf2-id-linha">
            <span className="taf2-rot">ID</span>
            <span className="taf2-val">{idCurto}</span>
          </div>
          <div
            className="taf2-logo-gestor"
            role="img"
            aria-label="Gestor de Fichas"
          />
        </div>
      </header>

      <section className="taf2-card">
        <div className="taf2-cab">
          <h2>
            <span className="taf2-num">1</span>Dados gerais
          </h2>
          <div className="taf2-aplica">
            <span>
              <Check marcado={!!taf.testExecutedWithClient} />
              Teste executado com o cliente
            </span>
            <span>
              <Check marcado={!!taf.testExecutedWithoutClient} />
              Teste executado sem o cliente
            </span>
          </div>
        </div>
        <div className="taf2-campos">
          <Campo className="taf2-c4" rotulo="Nome do quadro / painel" valor={ficha.nomeEquipamento} />
          <Campo className="taf2-c2 taf2-fim" rotulo="Identificador" valor={taf.identificador} />
          <Campo className="taf2-c2" rotulo="IND" valor={ficha.numeroInd} />
          <Campo className="taf2-c2" rotulo="TAG" valor={ficha.tag} />
          <Campo className="taf2-c2 taf2-fim" rotulo="Tensão" valor={taf.tensao} />
          <Campo className="taf2-c2" rotulo="Obra" valor={ficha.obra} />
          <Campo className="taf2-c2" rotulo="Cliente" valor={ficha.cliente} />
          <Campo className="taf2-c2 taf2-fim" rotulo="Data do teste" valor={taf.dataTeste} data />
          <Campo className="taf2-c4 taf2-ult" rotulo="Testadores" valor={semUsuariosOcultos(taf.testadores)} />
          <Campo className="taf2-c2 taf2-fim taf2-ult" rotulo="Data de fechamento" valor={taf.dataTermino} data />
        </div>
      </section>

      <section className="taf2-card">
        <div className="taf2-cab">
          <h2>
            <span className="taf2-num">2</span>Equipamentos utilizados nos ensaios
          </h2>
        </div>
        <div className="taf2-equip">
          {instrumentos.map((inst) => (
            <div className="taf2-equip-item" key={inst.id}>
              <Check marcado={usados.has(inst.id)} />
              <span className="taf2-equip-nome">{inst.nome}</span>
              <span className="taf2-serie">Série {inst.serie}</span>
            </div>
          ))}
          {instrumentos.length % 2 === 1 && <Outro />}
          <Outro />
          <Outro />
        </div>
      </section>

      <section className="taf2-card">
        <div className="taf2-cab">
          <h2>
            <span className="taf2-num">3</span>Teste de isolação Megger · circuito principal
          </h2>
          <Aplicavel naoAplicavel={taf.isNotApplicable} />
        </div>
        <div className="taf2-medidas">
          <Medida rotulo={<>Fase <b>R × S</b></>} valor={megger.rs} />
          <Medida rotulo={<>Fase <b>S × T</b></>} valor={megger.st} />
          <Medida rotulo={<>Fase <b>R × T</b></>} valor={megger.rt} />
          <Medida rotulo={<>Fase <b>R × N</b></>} valor={megger.rn} />
          <Medida rotulo={<>Fase <b>S × N</b></>} valor={megger.sn} />
          <Medida rotulo={<>Fase <b>T × N</b></>} valor={megger.tn} />
          <Medida rotulo={<>Fase <b>R × GND</b></>} valor={megger.rgnd} />
          <Medida rotulo={<>Fase <b>S × GND</b></>} valor={megger.sgnd} />
          <Medida rotulo={<>Fase <b>T × GND</b></>} valor={megger.tgnd} />
          <Medida rotulo={<b>N × GND</b>} valor={megger.ngnd} />
          <Medida className="taf2-destaque" rotulo="TENSÃO APLICADA" valor={megger.tensaoAplicada} />
        </div>
      </section>

      <section className="taf2-card">
        <div className="taf2-cab">
          <h2>
            <span className="taf2-num">4</span>Teste de Hi-Pot · circuito principal
          </h2>
          <Aplicavel naoAplicavel={taf.hiPotNotApplicable} />
        </div>
        <div className="taf2-medidas taf2-hipot">
          <Medida rotulo="Tensão aplicada" valor={hiPot.tensaoAplicada} />
          <Medida rotulo={<>Corrente de fuga <b>R</b></>} valor={hiPot.leakageR} />
          <Medida rotulo={<>Corrente de fuga <b>S</b></>} valor={hiPot.leakageS} />
          <Medida rotulo={<>Corrente de fuga <b>T</b></>} valor={hiPot.leakageT} />
        </div>
      </section>

      <section className="taf2-card">
        <div className="taf2-cab">
          <h2>
            <span className="taf2-num">5</span>Testes funcionais e visuais
          </h2>
          <Aplicavel naoAplicavel={taf.functionalNotApplicable} />
        </div>
        <div className="taf2-duas-colunas">
          {colunasItens.map((coluna, ci) => (
            <table className="taf2-lista" key={ci}>
              <thead>
                <tr>
                  <th>Item de inspeção</th>
                  <th className="taf2-col">C<small>conforme</small></th>
                  <th className="taf2-col">NC<small>não conforme</small></th>
                  <th className="taf2-col">N/A<small>não aplicável</small></th>
                </tr>
              </thead>
              <tbody>
                {coluna.map((item, idx) => {
                  const nGlobal = ci * metade + idx;
                  const chave = String(item.id ?? "");

                  const res = respostaPorId.has(chave)
                    ? respostaPorId.get(chave)
                    : ficha.items?.[nGlobal]?.resultado;
                  const categoria = item.categoria || "";

                  const anterior = idx === 0 ? null : coluna[idx - 1]?.categoria;
                  const abreGrupo = categoria && (idx === 0 || categoria !== anterior);
                  const continua = idx === 0 && ci > 0 && categoria === itensFolha[nGlobal - 1]?.categoria;
                  return (
                    <Fragment key={item.id ?? idx}>
                      {abreGrupo && (
                        <tr className="taf2-grupo">
                          <td colSpan={4}>
                            {categoria}
                            {continua ? " (cont.)" : ""}
                          </td>
                        </tr>
                      )}
                      <tr>
                        <td>
                          <span className="taf2-n">
                            {String(nGlobal + 1).padStart(2, "0")}
                          </span>
                          {item.descricao}
                        </td>
                        <td className="taf2-col">
                          <i className={`taf2-bola ${res === "ok" ? "marcado" : ""}`} />
                        </td>
                        <td className="taf2-col">
                          <i className={`taf2-bola ${res === "erro" ? "marcado" : ""}`} />
                        </td>
                        <td className="taf2-col">
                          <i className={`taf2-bola ${res === "na" ? "marcado" : ""}`} />
                        </td>
                      </tr>
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          ))}
        </div>
      </section>

      <section className="taf2-card taf2-obs">
        <div className="taf2-cab">
          <h2>
            <span className="taf2-num">6</span>Observações finais
          </h2>
        </div>
        <div className="taf2-linhas">
          {ficha.observacoes ? (
            ficha.observacoes
          ) : (
            <span className="taf2-vazio">Sem observações.</span>
          )}
        </div>
      </section>

      {ficha.alteracoesFeitas && (
        <section className="taf2-card">
          <div className="taf2-cab">
            <h2>
              <span className="taf2-num">7</span>Alterações feitas após finalização
            </h2>
          </div>
          <div className="taf2-linhas">{ficha.alteracoesFeitas}</div>
        </section>
      )}

      <div className="taf2-assin">
        <Assinatura titulo="TÉCNICO" assinatura={assinaturas.tecnico} />
        <Assinatura titulo="SUPERVISOR" assinatura={assinaturas.supervisor} />
        <Assinatura titulo="RESP. QUALIDADE" assinatura={assinaturas.qualidade} />
      </div>

      <footer className="taf2-rodape">
        <span>
          <b>Gestor de Fichas</b> · IndusPower · Ficha de TAF (operação 50)
        </span>
        <span>{idCurto ? `ID ${idCurto}` : ""}</span>
      </footer>
    </div>
  );
}
