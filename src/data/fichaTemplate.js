import {
  getPainelChecklistItems,
  getPainelVerificacaoItems,
} from "./painelTemplates";

export function buildPainelItems(tipoPainel) {
  return getPainelChecklistItems(tipoPainel, { incluirVerificacao: true }).map(
    (item) => ({
      id: item.id,
      descricao: item.descricao,
      categoria: item.categoria,
      etapa: item.etapa,
      sessionMarks: Array(15).fill(""),
      resultado: "",
    }),
  );
}

export function buildTafVerificacaoItems(tipoPainel) {
  return getPainelVerificacaoItems(tipoPainel).map((item) => ({
    id: item.id,
    descricao: item.descricao,
    categoria: item.categoria,
    etapa: item.etapa,
    sessionMarks: Array(15).fill(""),
    resultado: "",
  }));
}

export const OPERACOES = {
  10: {
    codigo: "10",
    nome: "Ficha de Controle",
    label: "FICHA DE CONTROLE – ESTRUTURA",
    equipe: "MONTAGEM MECÂNICA",
    objetivo: "Validação da estrutura física e componentes.",
    items: [
      { id: 1, descricao: "Conferir o layout da estrutura conforme projeto." },
      { id: 2, descricao: "Montagem e torque da estrutura." },
      { id: 3, descricao: "Montagem de placas e kits funcionais." },
      { id: 4, descricao: "Fixação de trilhos e canaletas." },
      { id: 5, descricao: "Instalar isoladores conforme especificação." },
      { id: 6, descricao: "Fixação de componentes e identificação (Tags)." },
      { id: 7, descricao: "Validar todas as etapas anteriores." },
    ],
  },

  50: {
    codigo: "50",
    nome: "Ficha de TAF (Testes Elétricos)",
    label: "FICHA DE TAF – ENERGIZAÇÃO E TESTES",
    equipe: "CABEAMENTO / COMISSIONAMENTO",
    objetivo: "Energização segura e testes funcionais (TAF).",
    isTaf: true,
    items: [
      { id: 1, descricao: "CONFERÊNCIA DOS COMPONENTES" },
      { id: 2, descricao: "DIMENSIONAL" },
      { id: 3, descricao: "ISOLAÇÃO" },
      { id: 4, descricao: "ENERGIZAÇÃO" },
      { id: 5, descricao: "LIMPEZA DO QUADRO/PAINEL" },
      { id: 6, descricao: "TESTE DE CONTINUIDADE" },
      { id: 7, descricao: "APERTO DE TODOS OS PARAFUSOS" },
    ],
  },

  80: {
    codigo: "80",
    nome: "Relatório Fotográfico",
    label: "RELATÓRIO FOTOGRÁFICO",
    equipe: "INSPEÇÃO",
    objetivo: "Registro fotográfico das evidências.",
    items: [],
  },

  90: {
    codigo: "90",
    nome: "Ficha de Qualidade (Inspeção Final)",
    label: "FICHA DE QUALIDADE – INSPEÇÃO FINAL",
    equipe: "QUALIDADE / QA",
    objetivo: "Inspeção final de acabamento e segurança.",
    items: [
      { id: 1, descricao: "Limpeza interna e externa do equipamento." },
      {
        id: 2,
        descricao: "Conferir aperto de todas as conexões (Amostragem).",
      },
      {
        id: 3,
        descricao: "Verificar presença de esquemas elétricos e manuais.",
      },
      {
        id: 4,
        descricao:
          "Conferir placa de identificação e etiquetas de advertência.",
      },
      {
        id: 5,
        descricao: "Inspeção visual de pintura e acabamentos metálicos.",
      },
      { id: 6, descricao: "Validar embalagem e proteção para transporte." },
    ],
  },
};

export const OPERACAO_KEYS = Object.keys(OPERACOES);

export function getChecklistItems(operacaoCodigo) {
  const op = OPERACOES[operacaoCodigo];
  return op ? op.items : OPERACOES["10"].items;
}

export const DEFAULT_OPERACAO = "10";

export const NOTA_DOCUMENTOS =
  "Documentos a serem enviados juntos com o equipamento: Projeto Atualizado " +
  "(última revisão), Formulário de Teste, Checklist, Certificado dos Produtos " +
  "(disjuntor, relé e componentes), Certificado de Pintura, TRT ou ART, " +
  "Laudo de Parametrização.";

export const INSTRUMENTOS_TAF = [
  { id: "alicate-amperimetro-digital-fluke-302", nome: "ALICATE AMPERÍMETRO DIGITAL - FLUKE 302+", serie: "57810221MV" },
  { id: "alicate", nome: "ALICATE AMPERÍMETRO DIGITAL - FLUKE 323", serie: "62862036MV" },
  { id: "alicate-terrometro-digital-minipa-et", nome: "ALICATE TERRÔMETRO DIGITAL - MINIPA ET-4310", serie: "2436358" },
  { id: "aterramento-temporario-eurobras", nome: "ATERRAMENTO TEMPORARIO - EUROBRAS", serie: "ATR-01" },
  { id: "bastao-aterramento-j-pires", nome: "BASTAO DE ATERRAMENTO - J-PIRES", serie: "BAST-01" },
  { id: "camera-termografica-fluke-ti125", nome: "CÂMERA TERMOGRÁFICA - FLUKE Ti125", serie: "Ti12515020582" },
  { id: "torque", nome: "CHAVE DE FENDA DE TORQUE - PHOENIX TSD-M", serie: "F1190532-18" },
  { id: "detector-tensao-minipa-ez-hv", nome: "DETECTOR DE TENSAO - MINIPA EZ-HV", serie: "1458949" },
  { id: "esquadro-aco-starrett-53m-350", nome: "ESQUADRO DE AÇO - STARRETT 53M-350", serie: "ESQ01" },
  { id: "etilometro-digital-formis-for-700", nome: "ETILÔMETRO DIGITAL - FORMIS FOR-700", serie: "2C0426000049" },
  { id: "hi-pot-fonte-atc-electric", nome: "HI-POT FONTE ATC - ELECTRIC TEST SERTA ET 5000-04", serie: "661" },
  { id: "luva-isolante-borracha-direita-orion", nome: "LUVA ISOLANTE DE BORRACHA (DIREITA) - ORION", serie: "19088425" },
  { id: "luva-isolante-borracha-esquerda-orion", nome: "LUVA ISOLANTE DE BORRACHA (ESQUERDA) - ORION", serie: "15215122" },
  { id: "medidor-espessura-camadas-r-d", nome: "MEDIDOR DE ESPESSURA DE CAMADAS - R&D TC-100", serie: "HL23M06NO05738" },
  { id: "medidor-relacao-transformador-instrum-ttr", nome: "MEDIDOR DE RELAÇÃO DE TRANSFORMADOR - INSTRUM TTR 2000 I", serie: "IN 514060-21485" },
  { id: "megohmetro-digital-instrum-dmg-5", nome: "MEGÔHMETRO DIGITAL - INSTRUM DMG 5 Ki", serie: "IN 515011-21584" },
  { id: "megohmetro-digital-megabras-md5050s", nome: "MEGÔHMETRO DIGITAL - MEGABRÁS MD5050S", serie: "ML 4135 E" },
  { id: "megohmetro-digital-minipa-mi-2700", nome: "MEGÔHMETRO DIGITAL - MINIPA MI-2700", serie: "MI2700000265" },
  { id: "megohmetro-digital-15kv-megabras-md15kvr", nome: "MEGÔHMETRO DIGITAL 15kV - MEGABRÁS MD15KVR", serie: "UE5071A" },
  { id: "megger", nome: "MEGÔHMETRO DIGITAL - MINIPA MI-2552", serie: "2976519" },
  { id: "microhmimetro-digital-instrutemp-microhm-10", nome: "MICROHMIMETRO DIGITAL - INSTRUTEMP MICROHM 10 i", serie: "IN 514071-21548" },
  { id: "multimetro-digital-fluke-17b", nome: "MULTÍMETRO DIGITAL - FLUKE 17B+", serie: "63870233WS" },
  { id: "paquimetro-analogico-zaas-precision", nome: "PAQUIMETRO ANALÓGICO - ZAAS PRECISION", serie: "PQ-01" },
  { id: "paquimetro", nome: "PAQUIMETRO DIGITAL - STANDARD GAGE", serie: "5J0037201" },
  { id: "termo", nome: "TERMOHIGRÔMETRO DIGITAL - MINIPA MTH-1300", serie: "TD-02" },
  { id: "termometro-infravermelho-fluke-62-max", nome: "TERMÔMETRO INFRAVERMELHO - FLUKE 62 MAX+", serie: "TD-01" },
  { id: "torquimetro-gedore-1-gbr-3550", nome: "TORQUÍMETRO - GEDORE 1 GBR 3550-10", serie: "F051814" },
  { id: "torquimetro-gedore-2", nome: "TORQUÍMETRO - GEDORE 2", serie: "TQ-01" },
  { id: "torquimetro-gedore-tq-03", nome: "TORQUÍMETRO - GEDORE TQ-03", serie: "R68900100", patrimonio: "115" },
  { id: "trena", nome: "TRENA FITA DE AÇO - IRWIN 13950", serie: "TR-01" },
];

function generateId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    try {
      return crypto.randomUUID();
    } catch {}
  }
  return (
    "xxxx-xxxx-4xxx-yxxx-xxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
    }) +
    "-" +
    Date.now().toString(36)
  );
}

export function createEmptyFicha(
  operacaoCodigo = DEFAULT_OPERACAO,
  tipoPainel = "",
) {
  const codigo = String(operacaoCodigo);
  const op = OPERACOES[codigo];
  const isEstrutura = codigo === "10";
  const isTaf = codigo === "50";

  return {
    id: generateId(),
    createdAt: new Date().toISOString(),
    codigo: "PRO-001",
    revisao: "01",
    nomeEquipamento: "",
    numeroInd: "",
    obra: "",
    cliente: "",
    tag: "",
    dataInicio: "",
    dataTermino: "",
    totalGavetas: "",
    tempoPrevisto: "",
    recurso: "",
    operacao: codigo,
    tipoPainel: tipoPainel || "",
    colaboradores: "",
    equipe: op.equipe,
    objetivo: op.objetivo,
    tafData: op.isTaf
      ? {
          testExecutedWithClient: false,
          testExecutedWithoutClient: false,
          tensao: "",
          cubiculo: "",
          testadores: "",
          dataTeste: new Date().toISOString().slice(0, 10),
          dataTermino: "",
          instrumentosSelecionados: [],
          megger: {
            rs: "",
            st: "",
            rt: "",
            rn: "",
            sn: "",
            tn: "",
            rgnd: "",
            sgnd: "",
            tgnd: "",
            ngnd: "",
            tensaoAplicada: "",
          },
          hiPot: {
            tensaoAplicada: "",
            leakageR: "",
            leakageS: "",
            leakageT: "",
          },
          isNotApplicable: false,
          hiPotNotApplicable: false,
          functionalNotApplicable: false,
        }
      : null,
    fotoData: codigo === "80" ? { fotos: [] } : null,
    tipoFotografico: codigo === "80" ? "geral" : undefined,

    sessions: Array.from({ length: 15 }, (_, i) => ({
      numero: i + 1,
      data: "",
      hIni: "",
      hFim: "",
    })),

    items:
      codigo === "80"
        ? []
        : isEstrutura && tipoPainel
          ? buildPainelItems(tipoPainel)
          : isTaf && tipoPainel
            ? buildTafVerificacaoItems(tipoPainel)
            : op.items.map((item) => ({
                id: item.id,
                descricao: item.descricao,
                sessao: item.sessao || "",
                sessionMarks: Array(15).fill(""),
                resultado: "",
                foto: "",
              })),

    observacoes: "",
    assinaturas: {
      producao: { nome: "", data: "", dataUrl: "" },
      tecnico: { nome: "", data: "", dataUrl: "" },
      supervisor: { nome: "", data: "", dataUrl: "" },
      qualidade: { nome: "", data: "", dataUrl: "" },
    },
    status: "aberta",
    statusAprovacao: "aguardando",
    motivoAprovacao: "",
    motivoReprovacao: "",
    aprovadoPor: "",
    aprovadoEm: "",
    reprovadoPor: "",
    reprovadoEm: "",
    finalizadaAt: null,
  };
}

export function ensurePainelItemsComVerificacao(tipoPainel, itemsAtuais) {
  if (!tipoPainel) return itemsAtuais;

  const completos = getPainelChecklistItems(tipoPainel, {
    incluirVerificacao: true,
  });

  const idsCompletos = completos.map((i) => i.id);
  const idsAtuais = (itemsAtuais || []).map((i) => i.id);

  if (idsCompletos.every((id) => idsAtuais.includes(id))) {
    return itemsAtuais;
  }

  const porId = {};
  (itemsAtuais || []).forEach((i) => {
    porId[i.id] = i;
  });

  return completos.map((t) => ({
    id: t.id,
    descricao: t.descricao,
    categoria: t.categoria,
    etapa: t.etapa,
    sessionMarks: porId[t.id]?.sessionMarks || Array(15).fill(""),
    resultado: porId[t.id]?.resultado || "",
    observacao: porId[t.id]?.observacao || "",
  }));
}
