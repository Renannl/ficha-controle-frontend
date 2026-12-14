
import interWoff2 from "./inter.woff2";
import logoIndusPower from "./induspower.svg";
import logoGestor from "./gestor-de-fichas.svg";

const ID = "taf2-recursos";

const CSS = `
@font-face {
  font-family: "Inter TAF";
  font-style: normal;
  font-weight: 100 900;
  font-display: block;
  src: url("${interWoff2}") format("woff2");
}
.taf2-logo-ip { background-image: url("${logoIndusPower}"); }
.taf2-logo-gestor { background-image: url("${logoGestor}"); }
`;

let montadas = 0;

export function usarRecursosTaf() {
  if (typeof document === "undefined") return () => {};
  montadas += 1;
  if (!document.getElementById(ID)) {
    const style = document.createElement("style");
    style.id = ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  return () => {
    montadas = Math.max(0, montadas - 1);
    if (montadas === 0) document.getElementById(ID)?.remove();
  };
}
