
export const FOTO_MAX_BYTES = 150 * 1024;
const ESPERA_SEM_FOTO_MS = 10 * 60 * 1000;

const apiPadrao = () => import.meta.env?.VITE_API_URL;
const cache = new Map();

function paraDataUrl(bytes, tipo) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return `data:${tipo};base64,${btoa(bin)}`;
}

export async function buscarFotoDoUsuario(
  token,
  { fetchFn = fetch, apiUrl = apiPadrao() } = {},
) {
  if (!token) return null;
  try {
    const r = await fetchFn(`${apiUrl}/me/foto`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!r.ok) return null;
    const blob = await r.blob();
    if (!blob.type.startsWith("image/") || blob.size > FOTO_MAX_BYTES) {
      return null;
    }
    return paraDataUrl(new Uint8Array(await blob.arrayBuffer()), blob.type);
  } catch {
    return null;
  }
}

export function fotoEmCache(username, agora = Date.now()) {
  const c = cache.get(username);
  return c && c.ate > agora ? c.foto : null;
}

export async function fotoDoUsuario(username, token, opcoes = {}) {
  if (!username || username === "master" || !token) return null;
  const agora = opcoes.agora ?? Date.now();
  const c = cache.get(username);
  if (c && c.ate > agora) return c.foto;
  const foto = await buscarFotoDoUsuario(token, opcoes);
  cache.set(username, {
    foto,
    ate: foto ? Infinity : agora + ESPERA_SEM_FOTO_MS,
  });
  return foto;
}

export function esquecerFotos() {
  cache.clear();
}
