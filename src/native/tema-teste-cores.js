
const MATIZ_MIN = 165;
const MATIZ_MAX = 200;
const SATURACAO_MIN = 0.3;
const MATIZ_LARANJA = 22;
const REALCE_SATURACAO = 1.8;

function paraHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return { h, s, l };
}

function paraRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [r + m, g + m, b + m].map((v) => Math.max(0, Math.min(255, Math.round(v * 255))));
}

export function laranjaDeRgb(r, g, b) {
  const { h, s, l } = paraHsl(r, g, b);
  if (h < MATIZ_MIN || h > MATIZ_MAX || s < SATURACAO_MIN) return null;
  const l2 = l >= 0.18 && l < 0.6 ? 0.38 + 0.56 * (l - 0.21) : l;
  const s2 = Math.min(1, s * REALCE_SATURACAO);
  return paraRgb(MATIZ_LARANJA, s2, l2);
}

const hex2 = (n) => n.toString(16).padStart(2, "0");

function expandirHex(h) {
  if (h.length === 3) return [...h].map((c) => c + c).join("");
  return h;
}

export function trocarVerdePorLaranja(texto) {
  if (typeof texto !== "string" || texto.indexOf("#") === -1 && !/rgba?\(/i.test(texto)) return texto;

  let saida = texto.replace(
    /(url\(\s*['"]?)?#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g,
    (inteiro, ehUrl, digitos) => {
      if (ehUrl) return inteiro;
      const h = expandirHex(digitos);
      const r = parseInt(h.slice(0, 2), 16);
      const g = parseInt(h.slice(2, 4), 16);
      const b = parseInt(h.slice(4, 6), 16);
      const novo = laranjaDeRgb(r, g, b);
      if (!novo) return inteiro;
      const alfa = h.length === 8 ? h.slice(6, 8) : "";
      const maiuscula = digitos === digitos.toUpperCase() && /[A-F]/.test(digitos);
      const cor = `#${novo.map(hex2).join("")}${alfa}`;
      return maiuscula ? cor.toUpperCase() : cor;
    },
  );

  saida = saida.replace(
    /rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(,\s*[\d.]+\s*)?\)/gi,
    (inteiro, r, g, b, alfa) => {
      const novo = laranjaDeRgb(+r, +g, +b);
      if (!novo) return inteiro;
      return alfa ? `rgba(${novo.join(",")}${alfa.replace(/\s+/g, "")})` : `rgb(${novo.join(",")})`;
    },
  );
  return saida;
}
