import fs from "node:fs"; import path from "node:path";
import postcss from "postcss";
import tema from "./tema-laranja-postcss.js";
const raiz = "C:/fichas-android/app/src";
const arqs = ["index.css","App-v2.css","entrada.css","marca.css","responsivo.css","native/app-nativo.css","components/print/taf-impressao/taf-impressao.css"];
let total = 0;
for (const a of arqs) {
  const f = path.join(raiz, a);
  const css = fs.readFileSync(f, "utf8");
  const r = await postcss([tema()]).process(css, { from: f });
  let n = 0; r.root.walkRules((x) => { if (x.__tema) n++; });
  let kf = 0; r.root.walkAtRules(/keyframes$/i, (x) => { if (x.__tema) kf++; });
  total += n;
  console.log(a.padEnd(48), "regras laranja:", String(n).padStart(4), " keyframes:", kf, " +", ((r.css.length - css.length) / 1024).toFixed(1) + " KB");
  if (a === "index.css") console.log(r.css.split("\n").filter((l) => /ambiente/.test(l) || /--blue|--shadow-glow/.test(l)).slice(0, 14).join("\n"));
}
console.log("TOTAL", total);
