import { trocarVerdePorLaranja } from "../src/native/tema-teste-cores.js";

const ATRIBUTO = '[data-ambiente="teste"]';
const FALA_DO_HTML = /^(:root|html(?:\[[^\]]*\])*|\[data-theme[^\]]*\])/;

export function seletorDoAmbienteTeste(seletor) {
  const s = seletor.trim();
  const m = FALA_DO_HTML.exec(s);
  if (m) return `${m[0]}:where(${ATRIBUTO})${s.slice(m[0].length)}`;
  return `:where(html${ATRIBUTO}) ${s}`;
}

const ehPropDeAnimacao = (p) => p === "animation" || p === "animation-name" || p === "-webkit-animation";

function dentroDeMediaPrint(no) {
  for (let p = no.parent; p; p = p.parent) {
    if (p.type === "atrule" && p.name === "media" && /\bprint\b/i.test(p.params)) return true;
  }
  return false;
}

export default function temaLaranjaDoTeste() {
  return {
    postcssPlugin: "tema-laranja-do-teste",
    Once(root) {
      const arquivo = root.source?.input?.file || "";
      if (/taf-impressao/.test(arquivo)) return;

      const keyframesLaranja = new Set();
      root.walkAtRules(/keyframes$/i, (kf) => {
        if (kf.__tema || dentroDeMediaPrint(kf)) return;
        let mudou = false;
        const copia = kf.clone({ name: kf.name, params: `${kf.params}-teste` });
        copia.__tema = true;
        copia.walkDecls((d) => {
          const v = trocarVerdePorLaranja(d.value);
          if (v !== d.value) {
            d.value = v;
            mudou = true;
          }
        });
        if (mudou) {
          kf.after(copia);
          keyframesLaranja.add(kf.params);
        }
      });

      root.walkRules((regra) => {
        if (regra.__tema) return;
        const pai = regra.parent;
        if (pai && pai.type === "atrule" && /keyframes$/i.test(pai.name)) return;
        if (dentroDeMediaPrint(regra)) return;

        const novas = [];
        regra.each((d) => {
          if (d.type !== "decl") return;
          let valor = trocarVerdePorLaranja(d.value);
          if (ehPropDeAnimacao(d.prop)) {
            for (const nome of keyframesLaranja) {
              valor = valor.replace(new RegExp(`(^|[\\s,])${nome}(?=$|[\\s,;])`, "g"), `$1${nome}-teste`);
            }
          }
          if (valor !== d.value) novas.push({ prop: d.prop, value: valor, important: d.important });
        });
        if (!novas.length) return;

        const copia = regra.clone({ selector: regra.selectors.map(seletorDoAmbienteTeste).join(", ") });
        copia.removeAll();
        for (const n of novas) copia.append({ prop: n.prop, value: n.value, important: n.important });
        copia.__tema = true;
        regra.after(copia);
      });
    },
  };
}
temaLaranjaDoTeste.postcss = true;
