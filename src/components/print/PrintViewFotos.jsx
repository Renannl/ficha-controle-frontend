import React from "react";

const HEADER_BG = "#1a4b50";
const HEADER_FG = "#fff";
const BORDER_COLOR = "#333";
const FOTOS_POR_PAGINA = 4;
const ALTURA_AREA_FOTO = "118mm";

export default function PrintViewFotos({
  ficha,
  isBook = false,
  titulo = "RELATÓRIO FOTOGRÁFICO",
}) {
  const fotos = ficha?.fotoData?.fotos || [];

  const pages = [];
  for (let i = 0; i < fotos.length; i += FOTOS_POR_PAGINA) {
    pages.push({ items: fotos.slice(i, i + FOTOS_POR_PAGINA) });
  }

  return (
    <div
      className={
        isBook
          ? "print-view-root fotos-pdf"
          : "print-view-root print-only fotos-pdf"
      }
      style={{ fontFamily: "Inter, sans-serif", color: "#000" }}
    >
      {pages.map((page, pageIdx) => (
        <div
          key={pageIdx}
          style={{
            pageBreakBefore: pageIdx > 0 ? "always" : undefined,
            breakBefore: pageIdx > 0 ? "page" : undefined,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: HEADER_BG,
              color: HEADER_FG,
              padding: "3mm 6mm",
              borderTopLeftRadius: 4,
              borderTopRightRadius: 4,
              marginBottom: "2mm",
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 800 }}>IndusPower</div>
              <div style={{ fontSize: 6, opacity: 0.8 }}>
                Powering Solutions
              </div>
            </div>
            <div style={{ fontSize: 10, fontWeight: 700 }}>{titulo}</div>
            <div
              style={{
                fontSize: 8,
                fontWeight: 600,
                maxWidth: "30%",
                textAlign: "right",
              }}
            >
              {ficha?.cliente || ""}
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "2mm",
              alignItems: "start",
            }}
          >
            {page.items.map((foto, idx) => {
              const fotoNumero = pageIdx * FOTOS_POR_PAGINA + idx + 1;
              const src = foto?.imagem || foto?.dataUrl || foto?.foto || "";

              return (
                <div
                  key={foto.id ?? idx}
                  style={{
                    border: `1px solid ${BORDER_COLOR}`,
                    borderRadius: 3,
                    overflow: "hidden",
                    background: "#fff",
                    breakInside: "avoid",
                    pageBreakInside: "avoid",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "2mm",
                      padding: "1mm 2.5mm",
                      background: "#e8f5e9",
                      borderBottom: `1px solid ${BORDER_COLOR}`,
                      fontSize: 8,
                      fontWeight: 700,
                    }}
                  >
                    <span
                      style={{
                        background: HEADER_BG,
                        color: HEADER_FG,
                        borderRadius: "50%",
                        width: "5mm",
                        height: "5mm",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 6,
                        flexShrink: 0,
                      }}
                    >
                      {fotoNumero}
                    </span>
                    <span
                      style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        flex: 1,
                      }}
                    >
                      {foto.descricao || "Sem descrição"}
                    </span>
                  </div>

                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      height: ALTURA_AREA_FOTO,
                      background: "#f5f5f5",
                      overflow: "hidden",
                    }}
                  >
                    {src ? (
                      <img
                        src={src}
                        alt={foto.descricao || `Foto ${fotoNumero}`}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                          display: "block",
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: "100%",
                          height: "100%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <span
                          style={{
                            color: "#999",
                            fontSize: 9,
                            fontWeight: 600,
                          }}
                        >
                          SEM FOTO
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              textAlign: "right",
              fontSize: 7,
              color: "#999",
              marginTop: "1mm",
              paddingRight: "1mm",
            }}
          >
            Página {pageIdx + 1} de {pages.length}
          </div>
        </div>
      ))}
    </div>
  );
}
