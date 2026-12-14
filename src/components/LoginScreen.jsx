import { useCallback, useEffect, useRef, useState } from "react";
import { UserPlus, X, Eye } from "lucide-react";
import useLoginForm from "../hooks/useLoginForm";
import Despedida, { lerDespedida } from "./Despedida";
import { isApp } from "../native/nativeApp";
import { listarPerfis, removerPerfil } from "../native/perfis";
import { setorDoPerfil } from "../native/PerfisSalvos";
import { getRoleColor } from "../utils/roleColors";
import { SVG_ARTE, SVG_CHEIA } from "./entrada/cenas";
import { corDoAmbiente } from "../native/ambiente";
import { animarEntrada } from "./entrada/animacao";
import "../entrada.css";

const MARCA = "/brand/gestor-de-fichas-simbolo.svg";
const MARCA_NEGATIVA = "/brand/gestor-de-fichas-simbolo-negativo.svg";

function iniciais(nome) {
  return (nome || "?")
    .split(/[\s._]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

function tamanhoDaBolinha(n) {
  if (n <= 6) return null;
  if (n <= 10) return 74;
  if (n <= 16) return 64;
  return 56;
}

function Avatar({ perfil, className = "ent-avatar" }) {
  if (perfil?.foto) {
    return <img className={className} src={perfil.foto} alt="" />;
  }
  return (
    <span
      className={className}
      aria-hidden="true"
      style={{ background: getRoleColor(perfil?.role) }}
    >
      {iniciais(perfil?.nome || perfil?.username)}
    </span>
  );
}

export default function LoginScreen({ onLogin, onEntrou }) {
  const [perfis, setPerfis] = useState([]);
  const [perfilEscolhido, setPerfilEscolhido] = useState(null);
  const [outraConta, setOutraConta] = useState(false);
  const [gerenciando, setGerenciando] = useState(false);
  const [verSenha, setVerSenha] = useState(false);

  const avatarRef = useRef(null);
  const listaRef = useRef(null);

  useEffect(() => {
    document.body.classList.add("ent-login");
    return () => document.body.classList.remove("ent-login");
  }, []);

  const [despedida, setDespedida] = useState(lerDespedida);
  const fimDespedida = useCallback(() => setDespedida(null), []);
  useEffect(() => {
    try {
      sessionStorage.removeItem("despedida");
    } catch {
    }
  }, []);

  useEffect(() => {
    if (!isApp) return;
    listarPerfis()
      .then(setPerfis)
      .catch(() => setPerfis([]));
  }, []);

  const entrarComAnimacao = useCallback(
    async (usuario, senha) => {
      const ok = await onLogin(usuario, senha);
      if (!ok) return ok;
      let nome = perfilEscolhido?.nome || usuario;
      let setor = perfilEscolhido ? setorDoPerfil(perfilEscolhido.role) : "";
      try {
        const salvo = JSON.parse(localStorage.getItem("user") || "null");
        if (salvo?.nome) nome = salvo.nome;
        if (!setor && salvo?.role) setor = setorDoPerfil(salvo.role);
      } catch {
      }
      await animarEntrada({ nome, setor, avatarEl: avatarRef.current });
      onEntrou?.();
      return ok;
    },
    [onLogin, onEntrou, perfilEscolhido],
  );

  const { usuario, senha, erro, loading, setUsuario, setSenha, handleSubmit } =
    useLoginForm(entrarComAnimacao);

  const mostrarPerfis =
    isApp && perfis.length > 0 && !outraConta && !perfilEscolhido;

  useEffect(() => {
    const ul = listaRef.current;
    if (!ul) return;
    const tam = tamanhoDaBolinha(perfis.length);
    if (tam) ul.style.setProperty("--av", `${tam}px`);
    else ul.style.removeProperty("--av");
    const id = requestAnimationFrame(() => {
      ul.classList.toggle("ent-rolando", ul.scrollHeight - ul.clientHeight > 4);
    });
    return () => cancelAnimationFrame(id);
  }, [perfis, mostrarPerfis]);

  function escolherPerfil(perfil) {
    setPerfilEscolhido(perfil);
    setUsuario(perfil.username);
    setSenha("");
  }

  function voltarParaPerfis() {
    setPerfilEscolhido(null);
    setOutraConta(false);
    setGerenciando(false);
    setUsuario("");
    setSenha("");
  }

  async function removerDoAparelho(perfil) {
    const restantes = await removerPerfil(perfil.username);
    setPerfis(restantes);
    if (restantes.length === 0) {
      setGerenciando(false);
      setOutraConta(true);
    }
  }

  const marca = (
    <div className="ent-perfis-marca">
      <img className="marca-clara" src={MARCA} alt="Gestor de Fichas" />
      <img className="marca-escura" src={MARCA_NEGATIVA} alt="" aria-hidden="true" />
      <div>
        <strong>Gestor de Fichas</strong>
        <span>Centro de Controle de Fichas</span>
      </div>
    </div>
  );

  const campoSenha = (
    <div className="ent-senha">
      <input
        id="login-pass"
        type={verSenha ? "text" : "password"}
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
        disabled={loading}
        autoComplete="current-password"
        autoFocus={!!perfilEscolhido}
      />
      <button
        type="button"
        className="ent-olho"
        onClick={() => setVerSenha((v) => !v)}
        aria-label={verSenha ? "Esconder a senha" : "Mostrar a senha"}
      >
        <Eye size={19} />
      </button>
    </div>
  );

  return (
    <>
      {despedida && <Despedida dados={despedida} onFim={fimDespedida} />}

      <div className="ent-dividida">
        <main className="ent-form">
          {mostrarPerfis ? (
            <section className="ent-perfis">
              {marca}
              <div className="ent-perfis-caixa">
                <div className="ent-perfis-topo">
                  <div>
                    <h2>Quem vai entrar?</h2>
                    <p>Toque no seu perfil e digite a senha.</p>
                  </div>
                  <button
                    type="button"
                    className="ent-link"
                    style={{ width: "auto", margin: 0, padding: "8px 10px" }}
                    onClick={() => setGerenciando((v) => !v)}
                  >
                    {gerenciando ? "Concluir" : "Gerenciar"}
                  </button>
                </div>

                <ul className="ent-lista" ref={listaRef}>
                  {perfis.map((p) => (
                    <li key={p.username}>
                      <button
                        type="button"
                        className={`ent-perfil${gerenciando ? " ent-perfil--gerenciando" : ""}`}
                        onClick={() =>
                          gerenciando ? removerDoAparelho(p) : escolherPerfil(p)
                        }
                        aria-label={
                          gerenciando
                            ? `Remover ${p.nome} deste aparelho`
                            : `Entrar como ${p.nome}`
                        }
                      >
                        <span className="ent-avatar-caixa">
                          <Avatar perfil={p} />
                          {gerenciando && (
                            <span className="ent-perfil-x" aria-hidden="true">
                              <X size={15} strokeWidth={3.2} />
                            </span>
                          )}
                        </span>
                        <span className="ent-nome">{p.nome}</span>
                        <span className="ent-setor">{setorDoPerfil(p.role)}</span>
                      </button>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  className="ent-link"
                  onClick={() => setOutraConta(true)}
                >
                  <UserPlus size={16} style={{ verticalAlign: "-3px", marginRight: 6 }} />
                  Usar outra conta
                </button>
              </div>
            </section>
          ) : perfilEscolhido ? (
            <section className="ent-escolhido">
              <span className="ent-anel" ref={avatarRef}>
                <Avatar perfil={perfilEscolhido} />
              </span>
              <h2>{perfilEscolhido.nome}</h2>
              <p className="ent-setor-grande">{setorDoPerfil(perfilEscolhido.role)}</p>
              <form onSubmit={handleSubmit}>
                <label htmlFor="login-pass">Senha do domínio</label>
                {campoSenha}
                <button type="submit" className="ent-btn" disabled={loading}>
                  {loading ? "Entrando…" : "Entrar"}
                </button>
                <button
                  type="button"
                  className="ent-link"
                  onClick={voltarParaPerfis}
                  disabled={loading}
                >
                  Não é você? Escolher outra conta
                </button>
                {erro && <div className="ent-erro">{erro}</div>}
              </form>
            </section>
          ) : (
            <form className="ent-caixa" onSubmit={handleSubmit}>
              <img className="ent-marca-grande marca-clara" src={MARCA} alt="Gestor de Fichas" />
              <img
                className="ent-marca-grande marca-escura"
                src={MARCA_NEGATIVA}
                alt=""
                aria-hidden="true"
              />
              <h1>Gestor de Fichas</h1>
              <p className="ent-sub">
                Entre com o mesmo usuário e senha do seu computador na empresa.
              </p>

              <label htmlFor="login-user">Usuário</label>
              <input
                id="login-user"
                type="text"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                disabled={loading}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck="false"
                placeholder="nome.sobrenome"
              />

              <label htmlFor="login-pass">Senha</label>
              {campoSenha}

              <button type="submit" className="ent-btn" disabled={loading}>
                {loading ? "Entrando…" : "Entrar"}
              </button>

              {isApp && perfis.length > 0 && (
                <button
                  type="button"
                  className="ent-link"
                  onClick={voltarParaPerfis}
                  disabled={loading}
                >
                  Voltar para as contas salvas
                </button>
              )}
              {erro && <div className="ent-erro">{erro}</div>}
            </form>
          )}

          <div className="ent-rod">Rede interna · INDUSPOWER</div>
        </main>

        <aside className="ent-arte" aria-hidden="true">
          <svg
            className="ent-svg"
            viewBox="0 0 800 900"
            preserveAspectRatio="xMidYMid slice"
            xmlns="http://www.w3.org/2000/svg"
            dangerouslySetInnerHTML={{ __html: corDoAmbiente(SVG_ARTE) }}
          />
          <div className="ent-texto">
            <h2>Do primeiro disjuntor à ficha assinada.</h2>
            <p>
              Montagem, barramento, cabeamento e TAF — com fotos, tempo de trabalho e
              aprovação no mesmo lugar, no computador do escritório ou no tablet ao lado
              do painel.
            </p>
            <div className="ent-assin">IndusPower · Powering Solutions</div>
          </div>
        </aside>
      </div>

      <div className="ent-cheia" aria-hidden="true">
        <div className="ent-miolo">
          <svg
            viewBox="-98 -104 200 194"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: corDoAmbiente(SVG_CHEIA) }}
          />
          <div className="ent-ola" id="ent-ola">
            Olá!
          </div>
          <div className="ent-setor-cheia" id="ent-setor-cheia" />
        </div>
        <div className="ent-marca-rod">IndusPower · Powering Solutions</div>
        <div className="ent-barra" />
      </div>
    </>
  );
}
