import { useRef, useState } from "react";
import {
  Camera,
  ImagePlus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import {
  enderecoFotoGaveta,
  enviarFotosGaveta,
  apagarFotoGaveta,
} from "../../hooks/useGavetas";

export default function GavetaFotos({
  fotos = [],
  onFotosChange,
  usuario = "",
  maxFotos = 60,
  fichaId,
  gavetaId,
}) {
  const fileInputRef = useRef(null);
  const camInputRef = useRef(null);
  const [visando, setVisando] = useState(null);
  const [enviando, setEnviando] = useState(0);
  const [erroEnvio, setErroEnvio] = useState("");
  const [removendo, setRemovendo] = useState(null);
  const [fichaCriada, setFichaCriada] = useState(null);

  async function adicionarArquivos(listaArquivos) {
    const todos = Array.from(listaArquivos || []);
    if (!todos.length) return;

    const cabem = Math.max(0, maxFotos - fotos.length);
    const arquivos = todos.slice(0, cabem);

    if (!arquivos.length) {
      setErroEnvio(`Limite de ${maxFotos} fotos atingido para esta gaveta.`);
      return;
    }

    setErroEnvio("");
    setEnviando(arquivos.length);
    try {
      const {
        fotos: novas,
        erros,
        fichaFotografica,
      } = await enviarFotosGaveta(fichaId, gavetaId, arquivos);

      if (fichaFotografica) setFichaCriada(fichaFotografica);

      if (novas.length) {
        onFotosChange?.([
          ...fotos,
          ...novas.map((f) => ({ ...f, usuario: f.usuario || usuario || "" })),
        ]);
      }

      if (erros.length) {
        setErroEnvio(
          `${erros.length} foto(s) não subiram: ${erros
            .map((e) => e.nome || "sem nome")
            .join(", ")}`,
        );
      } else if (todos.length > arquivos.length) {
        setErroEnvio(
          `Só cabiam ${arquivos.length}: o limite desta gaveta é ${maxFotos} fotos.`,
        );
      }
    } catch (err) {
      setErroEnvio(err.message || "Não deu para enviar as fotos.");
    } finally {
      setEnviando(0);
    }
  }

  // Só remove da tela depois que o servidor confirma a exclusão.
  async function removerFoto(index) {
    const foto = fotos[index];
    if (!foto || removendo) return;

    setErroEnvio("");
    setRemovendo(foto.id ?? index);
    try {
      if (foto.id) {
        await apagarFotoGaveta(fichaId, gavetaId, foto.id);
      }
      onFotosChange?.(fotos.filter((_, i) => i !== index));
      return true;
    } catch (err) {
      setErroEnvio(err.message || "Não foi possível remover a foto.");
      return false;
    } finally {
      setRemovendo(null);
    }
  }

  async function removerNoVisualizador() {
    const idx = visando;
    const ok = await removerFoto(idx);
    if (ok) setVisando(null);
  }

  return (
    <div className="gaveta-secao-card">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
          marginBottom: 12,
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: 15,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            gap: 7,
          }}
        >
          <Camera size={16} />
          Fotos da Gaveta
        </h3>
        <span
          style={{
            fontSize: 12,
            color: "#64748b",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          {enviando > 0 && (
            <>
              <Loader2 size={13} className="gaveta-girando" />
              enviando {enviando}...
            </>
          )}
          {fotos.length}/{maxFotos}
        </span>
      </div>

      <div
        style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}
      >
        <input
          ref={camInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: "none" }}
          onChange={(e) => {
            adicionarArquivos(e.target.files);
            e.target.value = "";
          }}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          style={{ display: "none" }}
          onChange={(e) => {
            adicionarArquivos(e.target.files);
            e.target.value = "";
          }}
        />

        <button
          type="button"
          className="gaveta-btn"
          onClick={() => camInputRef.current?.click()}
          disabled={enviando > 0}
          title="Tirar foto pela câmera"
        >
          <Camera size={14} /> Tirar Foto
        </button>
        <button
          type="button"
          className="gaveta-btn"
          onClick={() => fileInputRef.current?.click()}
          disabled={enviando > 0}
          title="Enviar fotos do dispositivo"
        >
          <ImagePlus size={14} /> Enviar Fotos
        </button>
      </div>

      {fichaCriada && (
        <div
          style={{
            marginBottom: 12,
            padding: "8px 11px",
            borderRadius: 8,
            background: "rgba(13,148,136,0.08)",
            border: "1px solid rgba(13,148,136,0.35)",
            color: "#0f766e",
            fontSize: 12.5,
          }}
        >
          Relatório fotográfico <strong>{fichaCriada.codigo}</strong> criado
          para este painel. As fotos das gavetas saem nele, uma folha por
          gaveta.
        </div>
      )}

      {erroEnvio && (
        <div
          style={{
            marginBottom: 12,
            padding: "8px 11px",
            borderRadius: 8,
            background: "rgba(220,38,38,0.08)",
            border: "1px solid rgba(220,38,38,0.35)",
            color: "#b91c1c",
            fontSize: 12.5,
          }}
        >
          {erroEnvio}
        </div>
      )}

      {fotos.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "26px 16px",
            color: "#94a3b8",
            fontSize: 13,
            border: "1px dashed #cbd5e1",
            borderRadius: 10,
          }}
        >
          <Camera size={26} style={{ marginBottom: 6, opacity: 0.6 }} />
          <br />
          Nenhuma foto para esta gaveta.
          <br />
          <span style={{ fontSize: 12 }}>
            Use "Tirar Foto" (câmera) ou "Enviar Fotos".
          </span>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
            gap: 10,
          }}
        >
          {fotos.map((foto, idx) => (
            <div
              key={foto.id ?? `idx-${idx}`}
              style={{
                position: "relative",
                borderRadius: 10,
                overflow: "hidden",
                border: "1px solid #e2e8f0",
                aspectRatio: "1 / 1",
                background: "#f1f5f9",
                cursor: "pointer",
                opacity: removendo === (foto.id ?? idx) ? 0.5 : 1,
              }}
              onClick={() => setVisando(idx)}
            >
              <img
                src={enderecoFotoGaveta(foto, { mini: true })}
                alt={`Foto ${idx + 1}`}
                loading="lazy"
                decoding="async"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  top: 4,
                  left: 4,
                  background: "rgba(15,23,42,0.75)",
                  color: "#fff",
                  fontSize: 10,
                  fontWeight: 700,
                  borderRadius: 6,
                  padding: "2px 7px",
                }}
              >
                {idx + 1}
              </span>
              <button
                type="button"
                disabled={removendo !== null}
                onClick={(e) => {
                  e.stopPropagation();
                  removerFoto(idx);
                }}
                style={{
                  position: "absolute",
                  top: 4,
                  right: 4,
                  border: "none",
                  background: "rgba(220,38,38,0.9)",
                  color: "#fff",
                  borderRadius: 6,
                  padding: 4,
                  cursor: "pointer",
                  display: "flex",
                  lineHeight: 0,
                }}
                title="Remover foto"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {visando !== null && fotos[visando] && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.85)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 14,
            padding: 16,
          }}
          onClick={() => setVisando(null)}
        >
          <img
            src={enderecoFotoGaveta(fotos[visando])}
            alt={`Foto ${visando + 1}`}
            decoding="async"
            style={{
              maxWidth: "92%",
              maxHeight: "78vh",
              borderRadius: 10,
              boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
            }}
            onClick={(e) => e.stopPropagation()}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              color: "#fff",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="gaveta-btn"
              style={{ color: "#fff", borderColor: "#fff" }}
              onClick={() =>
                setVisando((v) => (v > 0 ? v - 1 : fotos.length - 1))
              }
            >
              <ChevronLeft size={16} />
            </button>
            <span style={{ fontSize: 13, fontWeight: 600 }}>
              {visando + 1} / {fotos.length}
            </span>
            <button
              type="button"
              className="gaveta-btn"
              style={{ color: "#fff", borderColor: "#fff" }}
              onClick={() =>
                setVisando((v) => (v < fotos.length - 1 ? v + 1 : 0))
              }
            >
              <ChevronRight size={16} />
            </button>
            <button
              type="button"
              className="gaveta-btn"
              disabled={removendo !== null}
              style={{ color: "#ef4444", borderColor: "#ef4444" }}
              onClick={removerNoVisualizador}
            >
              <Trash2 size={14} /> Remover
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
