import { useEffect, useState } from "react";
import { SVG_SAIDA } from "./entrada/cenas";
import { corDoAmbiente } from "../native/ambiente";
import "../entrada.css";

export const DURACAO_TELA_MS = 2000;
export const DURACAO_SAIDA_MS = 2600;
const FADE_MS = 420;
const TOQUE_LIBERADO_MS = 800;

export function lerDespedida() {
  try {
    const valor = sessionStorage.getItem("despedida");
    return valor ? JSON.parse(valor) : null;
  } catch {
    return null;
  }
}

const movimentoOk = () =>
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Despedida({ dados, onFim, duracao = DURACAO_SAIDA_MS }) {
  const [aberta, setAberta] = useState(false);
  const [fecha, setFecha] = useState(false);
  const [travou, setTravou] = useState(false);
  const [diz, setDiz] = useState(false);
  const [saindo, setSaindo] = useState(false);
  const [podePular, setPodePular] = useState(false);

  useEffect(() => {
    const curto = !movimentoOk();
    const total = curto ? 1000 : duracao;
    const t = [
      setTimeout(() => setAberta(true), 20),
      setTimeout(() => setFecha(true), curto ? 30 : 220),
      setTimeout(() => setTravou(true), curto ? 40 : 900),
      setTimeout(() => setDiz(true), curto ? 50 : 1040),
      setTimeout(() => setSaindo(true), total - FADE_MS),
      setTimeout(onFim, total),
      setTimeout(() => setPodePular(true), TOQUE_LIBERADO_MS),
    ];
    return () => t.forEach(clearTimeout);
  }, [onFim, duracao]);

  const expirou = dados?.motivo === "expirou";
  const primeiroNome = String(dados?.nome || "")
    .trim()
    .split(/\s+/)[0];

  const titulo = expirou
    ? "Sua sessão terminou"
    : primeiroNome
      ? `Até logo, ${primeiroNome}!`
      : "Até logo!";
  const texto = expirou
    ? "Por segurança, saímos da sua conta. Entre novamente para continuar."
    : "Seu tempo de trabalho foi registrado. Até a próxima!";

  const classes = [
    "sai-tela",
    aberta && !saindo ? "sai-aberta" : "",
    fecha ? "sai-fecha" : "",
    travou ? "sai-travou" : "",
    diz ? "sai-diz" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={classes}
      role="status"
      aria-live="polite"
      onClick={() => podePular && onFim()}
    >
      <div className="sai-miolo">
        <svg
          viewBox="-104 -104 208 196"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: corDoAmbiente(SVG_SAIDA) }}
        />
        <div className="sai-ate">{titulo}</div>
        <div className="sai-resumo">{texto}</div>
      </div>
      <div className="sai-marca-rod">IndusPower · Powering Solutions</div>
      <span
        className="sai-barra"
        aria-hidden="true"
        style={{ animationDuration: `${duracao}ms` }}
      />
    </div>
  );
}
