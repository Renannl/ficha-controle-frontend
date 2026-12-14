export function cargosDe(user) {
  if (!user) return [];

  if (Array.isArray(user.cargos)) {
    const lista = user.cargos.filter(Boolean);
    if (lista.length > 0) return lista;
  }

  const role = String(user.role || "").trim();
  if (role && role !== "admin") return [role];

  return [];
}

export function temCargo(user, cargo) {
  return cargosDe(user).includes(cargo);
}

export function temAlgumCargo(user, cargosLista) {
  const cargos = cargosDe(user);
  return cargosLista.some((c) => cargos.includes(c));
}

export function ehAdmin(user) {
  return user?.role === "admin";
}

export const CARGO_INSTRUMENTOS = "instrumentos";
export const PERMISSAO_INSTRUMENTOS = "taf_instrumentos";

export function podeGerirInstrumentos(user) {
  if (!user) return false;
  if (user.role === "admin") return true;
  if (cargosDe(user).includes(CARGO_INSTRUMENTOS)) return true;
  const permissoes = Array.isArray(user.permissoes) ? user.permissoes : [];
  return permissoes.includes(PERMISSAO_INSTRUMENTOS);
}

export function soGereInstrumentos(user) {
  if (!user || user.role === "admin") return false;
  const cargos = cargosDe(user);
  return cargos.length === 1 && cargos[0] === CARGO_INSTRUMENTOS;
}

export function presetsDeCargos(cargos, ROLE_PRESETS) {
  const set = new Set();
  (cargos || []).forEach((c) => {
    (ROLE_PRESETS[c] || []).forEach((p) => set.add(p));
  });
  return [...set];
}
