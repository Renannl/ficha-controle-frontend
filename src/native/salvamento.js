
const fontes = new Map();

export function registrarFonteDeSalvamento(id, fonte) {
  fontes.set(id, fonte);
  return () => {
    if (fontes.get(id) === fonte) fontes.delete(id);
  };
}

export async function salvarTudo({ limiteMs = 20000 } = {}) {
  const falhas = [];
  const trabalhos = [...fontes.entries()].map(async ([id, fonte]) => {
    try {
      await fonte.salvarAgora();
    } catch (err) {
      falhas.push({ id, nome: fonte.nome || id, erro: err?.message || String(err) });
    }
  });

  let timer;
  let acabouOTempo = false;
  const limite = new Promise((resolve) => {
    timer = setTimeout(() => {
      acabouOTempo = true;
      resolve();
    }, limiteMs);
  });
  await Promise.race([Promise.all(trabalhos), limite]);
  clearTimeout(timer);
  if (acabouOTempo) {
    falhas.push({ id: "tempo", nome: "Conexão", erro: "o servidor demorou demais para responder" });
  }
  return { ok: falhas.length === 0, falhas };
}

export function textoDasFalhas(falhas) {
  return (falhas || []).map((f) => `${f.nome}: ${f.erro}`).join("; ");
}
