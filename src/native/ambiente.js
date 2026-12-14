import { infoDoApp } from "./atualizacao";
import { trocarVerdePorLaranja } from "./tema-teste-cores";

export function ambienteTeste() {
  return typeof document !== "undefined" && document.documentElement.dataset.ambiente === "teste";
}

export function corDoAmbiente(texto) {
  return ambienteTeste() ? trocarVerdePorLaranja(texto) : texto;
}

export async function definirAmbiente() {
  try {
    const info = await infoDoApp();
    if (info.canal === "teste") document.documentElement.dataset.ambiente = "teste";
    else delete document.documentElement.dataset.ambiente;
  } catch {
  }
}
