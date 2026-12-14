const OCULTOS = new Set(["master"]);

export function ehUsuarioOculto(nome) {
  return OCULTOS.has(String(nome || "").trim().toLowerCase());
}

export function semUsuariosOcultos(texto) {
  if (!texto) return texto;
  return String(texto)
    .split(",")
    .map((n) => n.trim())
    .filter((n) => n && !ehUsuarioOculto(n))
    .join(", ");
}
