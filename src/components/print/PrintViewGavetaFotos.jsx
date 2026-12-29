import React from "react";
import { enderecoFotoGaveta } from "../../hooks/useGavetas";

const HEADER_BG = "#1a4b50";
const HEADER_FG = "#fff";
const FOTOS_POR_PAGINA = 4;

const estiloPagina = {
  boxSizing: "border-box",
  width: "100%",
  height: "200mm",
  paddingTop: "2mm",
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  breakInside: "avoid",
  pageBreakInside: "avoid",
};

const estiloGrade = {
  flex: "1 1 0",
  minHeight: 0,
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gridTemplateRows: "repeat(2, minmax(0, 1fr))",
  gap: "2mm",
};

function dividirEmPaginas(fotos) {
  const paginas = [];
  for (let i = 0; i < fotos.length; i += FOTOS_POR_PAGINA) {
    paginas.push(fotos.slice(i, i + FOTOS_POR_PAGINA));
  }
  return paginas;
}

function FotoCard({ foto, numero }) {
  const descricao = foto?.nomeControle || foto?.descricao || "Sem descrição";

  return (
    <div
      style={{
        minWidth: 0,
        minHeight: 0,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        border: "1px solid #333",
        borderRadius: 3,
        background: "#fff",
        breakInside: "avoid",
        pageBreakInside: "avoid",
      }}
    >
      <div
        style={{
          flex: "0 0 auto",
          minWidth: 0,
          display: "flex",
          alignItems: "center",
          gap: "2mm",
          padding: "1mm 2.5mm",
          background: "#e8f5e9",
          borderBottom: "1px solid #bbb",
          fontSize: 8,
          fontWeight: 700,
        }}
      >
        <span
          style={{
            flex: "0 0 5mm",
            width: "5mm",
            height: "5mm",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "50%",
            background: HEADER_BG,
            color: HEADER_FG,
            fontSize: 6,
          }}
        >
          {numero}
        </span>
        <span
          style={{
            minWidth: 0,
            flex: 1,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {descricao}
        </span>
      </div>

      <div
        style={{
          position: "relative",
          flex: "1 1 0",
          minWidth: 0,
          minHeight: 0,
          overflow: "hidden",
          background: "#f5f5f5",
        }}
      >
        {foto?.src ? (
          <img
            src={foto.src}
            alt={descricao}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              objectFit: "contain",
              objectPosition: "center",
              display: "block",
            }}
          />
        ) : (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#999",
              fontSize: 9,
              fontWeight: 600,
            }}
          >
            SEM FOTO
          </div>
        )}
      </div>
    </div>
  );
}

export default function PrintViewGavetaFotos({
  gaveta,
  ficha,
  numeroG,
  isBook = false,
}) {
  const fotos = (gaveta?.dados?.fotos || []).map((foto) => ({
    ...foto,
    src: enderecoFotoGaveta(foto, { impressao: true }),
  }));

  const paginas = dividirEmPaginas(fotos);
  const numeroFormatado = `G${String(numeroG).padStart(2, "0")}`;
  const indCompartilhado = ficha?.numeroInd || ficha?.dados?.numeroInd || "—";

  return (
    <div
      className={
        isBook
          ? "print-view-root fotos-pdf"
          : "print-view-root print-only fotos-pdf"
      }
      style={{ fontFamily: "Inter, sans-serif", color: "#000" }}
    >
      {paginas.map((grupo, pageIdx) => (
        <section
          key={pageIdx}
          style={{
            ...estiloPagina,
            pageBreakBefore: pageIdx > 0 ? "always" : undefined,
            breakBefore: pageIdx > 0 ? "page" : undefined,
          }}
        >
          <header
            style={{
              flex: "0 0 auto",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "4mm",
              marginBottom: "2mm",
              padding: "3mm 6mm",
              background: HEADER_BG,
              color: HEADER_FG,
              borderTopLeftRadius: 4,
              borderTopRightRadius: 4,
            }}
          >
            <div style={{ flex: "0 0 auto" }}>
              <div style={{ fontSize: 11, fontWeight: 800 }}>IndusPower</div>
              <div style={{ fontSize: 6, opacity: 0.8 }}>
                Powering Solutions
              </div>
            </div>

            <div
              style={{
                minWidth: 0,
                flex: 1,
                textAlign: "center",
                fontSize: 10,
                fontWeight: 700,
              }}
            >
              RELATÓRIO FOTOGRÁFICO — {numeroFormatado}
            </div>

            <div
              style={{
                flex: "0 0 28%",
                textAlign: "right",
                fontSize: 8,
                fontWeight: 600,
              }}
            >
              {ficha?.cliente || ficha?.dados?.cliente || ""}
              <br />
              {indCompartilhado}
            </div>
          </header>

          <div style={estiloGrade}>
            {grupo.map((foto, idx) => {
              const numero = pageIdx * FOTOS_POR_PAGINA + idx + 1;
              return (
                <FotoCard
                  key={foto?.id ?? `${pageIdx}-${idx}`}
                  foto={foto}
                  numero={numero}
                />
              );
            })}
          </div>

          <footer
            style={{
              flex: "0 0 auto",
              marginTop: "1mm",
              paddingRight: "1mm",
              textAlign: "right",
              fontSize: 7,
              color: "#777",
            }}
          >
            {numeroFormatado} · Página {pageIdx + 1} de {paginas.length}
          </footer>
        </section>
      ))}
    </div>
  );
}
