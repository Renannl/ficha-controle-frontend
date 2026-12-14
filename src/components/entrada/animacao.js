
const $ = (id) => document.getElementById(id);

export const movimentoOk = () =>
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const telaLarga = () => window.matchMedia("(min-width:901px)").matches;

export const primeiroNome = (nome) =>
  String(nome || "").trim().split(/\s+/)[0] || "você";

export function carimbar(el) {
  if (!el) return;
  el.style.opacity = "1";
  if (!movimentoOk()) return;
  el.animate(
    [
      { opacity: 0, transform: "scale(2.6) rotate(6deg)" },
      { opacity: 1, transform: "scale(.9) rotate(-2deg)", offset: 0.5 },
      { opacity: 1, transform: "scale(1.08) rotate(1deg)", offset: 0.72 },
      { opacity: 1, transform: "scale(1) rotate(0deg)" },
    ],
    { duration: 560, easing: "cubic-bezier(.2,.9,.3,1)" },
  );
}

export function selarPerfil(avatarEl) {
  return new Promise((resolve) => {
    if (!avatarEl || !movimentoOk()) return resolve();
    const r = avatarEl.getBoundingClientRect();
    const selo = document.createElement("div");
    selo.id = "ent-selo-perfil";
    selo.style.cssText = `left:${r.left}px; top:${r.top}px; width:${r.width}px; height:${r.height}px`;
    selo.innerHTML =
      '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 24.5l7.6 7.6L35.5 16"/></svg>';
    document.body.appendChild(selo);
    requestAnimationFrame(() => selo.classList.add("ok"));
    setTimeout(() => {
      selo.style.opacity = "0";
    }, 760);
    setTimeout(() => {
      selo.remove();
      resolve();
    }, 1000);
  });
}

function entrarComZoom(nome) {
  return new Promise((resolve) => {
    const dv = document.querySelector(".ent-dividida");
    const lf = document.querySelector(".ent-form");
    const cena = $("ent-cena");
    if (!dv || !lf || !cena) return resolve();

    let fim = false;
    let S = 1;
    cena.style.willChange = "transform";
    const acabar = () => {
      if (fim) return;
      fim = true;
      cena.style.transition = "transform .8s cubic-bezier(.4,0,.2,1)";
      cena.style.transform = `translate(22px,-18px) scale(${(S * 1.12).toFixed(3)})`;
      dv.classList.add("ent-fim", "ent-saindo");
      setTimeout(() => { cena.style.willChange = "auto"; resolve(); }, 700);
    };

    const txt = $("ent-nome");
    txt.textContent = nome;
    txt.setAttribute("font-size", "15");
    let len = txt.getComputedTextLength();
    if (len > 60) {
      txt.setAttribute("font-size", ((15 * 60) / len).toFixed(2));
      len = txt.getComputedTextLength();
    }
    const rev = $("ent-revela");
    rev.setAttribute("x", (37 - len / 2 - 3).toFixed(1));
    rev.setAttribute("width", (len + 6).toFixed(1));
    $("ent-caneta").setAttribute("cx", (37 - len / 2 - 1).toFixed(1));

    const disj = [...document.querySelectorAll(".ent-disj")];
    disj.forEach((d) => {
      d.style.transition = "none";
      d.style.transform = "translateY(-30px)";
      d.style.opacity = "0";
    });

    const w = window.innerWidth;
    const h = window.innerHeight;
    const k = Math.max(w / 800, h / 900);
    S = Math.min((0.76 * h) / (240 * k), (0.64 * w) / (236 * k));

    const w0 = lf.getBoundingClientRect().width;
    dv.style.transition = "none";
    dv.style.gridTemplateColumns = `${w0}px 1fr`;
    dv.getBoundingClientRect();
    dv.style.transition = "";
    dv.classList.add("ent-entrando");
    dv.style.gridTemplateColumns = "0px 1fr";
    cena.style.transform = `translate(22px,-18px) scale(${S.toFixed(3)})`;

    setTimeout(() => {
      $("ent-bv").style.opacity = 1;
    }, 1050);

    setTimeout(() => {
      const ms = Math.min(1500, 700 + nome.length * 90);
      rev.style.transition = `transform ${ms}ms linear`;
      rev.style.transform = "scaleX(1)";
      disj.forEach((d, i) => {
        setTimeout(() => {
          d.style.transition =
            "transform .36s cubic-bezier(.3,1.45,.5,1), opacity .18s ease";
          d.style.transform = "";
          d.style.opacity = "1";
        }, i * 110);
      });
      const caneta = $("ent-caneta");
      caneta.style.opacity = 1;
      caneta.style.transition = `transform ${ms}ms linear, opacity .25s ease`;
      caneta.style.transform = `translateX(${(len + 2).toFixed(1)}px)`;

      setTimeout(() => {
        caneta.style.opacity = 0;
        const en = $("ent-energia");
        en.style.transition = "opacity .2s ease";
        en.style.opacity = "1";
        [...en.children].forEach((barra, i) => {
          setTimeout(() => {
            barra.style.transition = "stroke-dashoffset .5s ease-out";
            barra.style.strokeDashoffset = "0";
          }, i * 130);
        });
        setTimeout(() => {
          const led = $("ent-led");
          led.style.transition = "opacity .3s ease";
          led.style.opacity = "1";
          $("ent-clarao")?.animate(
            [{ opacity: 0 }, { opacity: 0.22 }, { opacity: 0 }],
            { duration: 420, easing: "ease-out" },
          );
        }, 460);
        setTimeout(() => {
          document.querySelectorAll("#ent-itens .ent-tique").forEach((el, i) => {
            setTimeout(() => {
              el.style.transition = "stroke-dashoffset .24s ease-out";
              el.style.strokeDashoffset = "0";
            }, i * 140);
          });
          setTimeout(() => carimbar($("ent-carimbo")), 4 * 140 + 160);
        }, 620);
      }, ms + 80);

      setTimeout(acabar, ms + 80 + 2450);
    }, 1350);

    setTimeout(() => dv.addEventListener("click", acabar), 900);
  });
}

function boasVindasCheia(nome, setor) {
  return new Promise((resolve) => {
    const c = document.querySelector(".ent-cheia");
    if (!c) return resolve();
    $("ent-ola").textContent = `Olá, ${nome}!`;
    $("ent-setor-cheia").textContent =
      setor || "Tudo pronto. Abrindo as suas fichas…";
    c.classList.add("ent-aberta");

    const curto = !movimentoOk();
    if (!curto) {
      const disj = [...document.querySelectorAll(".entc-disj")];
      disj.forEach((d) => {
        d.style.transition = "none";
        d.style.transform = "translateY(-30px)";
        d.style.opacity = "0";
      });
      requestAnimationFrame(() => {
        disj.forEach((d, i) =>
          setTimeout(
            () => {
              d.style.transition =
                "transform .34s cubic-bezier(.3,1.45,.5,1), opacity .18s ease";
              d.style.transform = "";
              d.style.opacity = "1";
            },
            120 + i * 90,
          ),
        );
      });
      setTimeout(() => {
        const en = $("entc-energia");
        en.style.transition = "opacity .2s ease";
        en.style.opacity = "1";
        [...en.children].forEach((b, i) =>
          setTimeout(() => {
            b.style.transition = "stroke-dashoffset .45s ease-out";
            b.style.strokeDashoffset = "0";
          }, i * 120),
        );
        const led = $("entc-led");
        led.style.transition = "opacity .3s ease";
        led.style.opacity = "1";
      }, 700);
      setTimeout(() => {
        document.querySelectorAll(".entc-tique").forEach((el, i) =>
          setTimeout(() => {
            el.style.transition = "stroke-dashoffset .22s ease-out";
            el.style.strokeDashoffset = "0";
          }, i * 110),
        );
        setTimeout(() => carimbar($("entc-carimbo")), 420);
      }, 1000);
    }

    let fim = false;
    const acabar = () => {
      if (fim) return;
      fim = true;
      c.classList.add("ent-saindo");
      document.querySelector(".ent-dividida")?.classList.add("ent-saindo");
      setTimeout(resolve, 520);
    };
    setTimeout(acabar, curto ? 900 : 3000);
    setTimeout(() => c.addEventListener("click", acabar, { once: true }), 800);
  });
}

export async function animarEntrada({ nome, setor, avatarEl }) {
  const primeiro = primeiroNome(nome);
  if (avatarEl) await selarPerfil(avatarEl);
  if (telaLarga() && movimentoOk()) await entrarComZoom(primeiro);
  else await boasVindasCheia(primeiro, setor);

  document.body.classList.add("ent-chegando");
  setTimeout(() => document.body.classList.remove("ent-chegando"), 700);
}
