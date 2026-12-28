import React from "react";

const HEADER_BG = "#1a4b50";
const HEADER_FG = "#fff";
const BORDER_COLOR = "#333";
const FOTOS_POR_PAGINA = 2;
const ALTURA_AREA_FOTO = "146mm";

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
            paddingTop: "4mm",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: HEADER_BG,
              color: HEADER_FG,
              padding: "5mm 8mm",
              borderTopLeftRadius: 4,
              borderTopRightRadius: 4,
              marginBottom: "3mm",
            }}
          >
            <div>
              <div style={{ fontSize: 12, fontWeight: 800 }}>IndusPower</div>
              <div style={{ fontSize: 7, opacity: 0.8 }}>
                Powering Solutions
              </div>
            </div>
            <div style={{ fontSize: 11, fontWeight: 700 }}>{titulo}</div>
            <div
              style={{
                fontSize: 9,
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
              gap: "3mm",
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
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "2mm",
                      padding: "2mm 3mm",
                      background: "#e8f5e9",
                      borderBottom: `1px solid ${BORDER_COLOR}`,
                      fontSize: 9,
                      fontWeight: 700,
                    }}
                  >
                    <span
                      style={{
                        background: HEADER_BG,
                        color: HEADER_FG,
                        borderRadius: "50%",
                        width: "6mm",
                        height: "6mm",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 7,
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
                    className="foto-frame"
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
                        className="foto-contain"
                        src={src}
                        alt={foto.descricao || `Foto ${fotoNumero}`}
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
              fontSize: 8,
              color: "#999",
              marginTop: "2mm",
              paddingRight: "2mm",
            }}
          >
            Página {pageIdx + 1} de {pages.length}
          </div>
        </div>
      ))}
    </div>
  );
}
