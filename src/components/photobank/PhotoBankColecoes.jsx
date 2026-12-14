import { useGavetas } from "../../hooks/useGavetas";
import {
  getFichaPhotos,
  getFichaGavetaFotos,
} from "../../utils/getFichasPhotos";
import { Boxes, Camera } from "lucide-react";
import { tituloColecao } from "../../utils/colecaoTitulo";

function ehFichaCcm(ficha) {
  return (
    String(
      ficha?.tipoPainel || ficha?.dados?.tipoPainel || "",
    ).toLowerCase() === "ccm"
  );
}

function urlDeFoto(foto) {
  if (!foto) return "";
  return foto.dataUrl || foto.imagem || foto.foto || foto.url || foto.src || "";
}

function ColecaoCard({ colecao, fichas, onOpenColecao }) {
  const fichasDaColecao = fichas;

  const fichaComFotoGeral = fichasDaColecao.find(
    (f) => getFichaPhotos(f).length > 0,
  );

  const fichaCcm = fichasDaColecao.find(ehFichaCcm);
  const fichaId = fichaCcm ? (fichaCcm.dbId ?? fichaCcm.id) : null;
  const { gavetas } = useGavetas(
    fichaComFotoGeral ? null : fichaId,
  );

  let capa = "";
  if (fichaComFotoGeral) {
    capa = urlDeFoto(getFichaPhotos(fichaComFotoGeral)[0]);
  }

  if (!capa && fichaCcm && gavetas) {
    const gavetasComFotos = gavetas
      .filter((g) => Array.isArray(g?.dados?.fotos) && g.dados.fotos.length > 0)
      .sort((a, b) => Number(a.numero) - Number(b.numero));

    const primeiraFotoGaveta = gavetasComFotos[0]?.dados?.fotos?.[0];
    capa = urlDeFoto(primeiraFotoGaveta);
  }

  const totalFotosFichas = fichasDaColecao.reduce(
    (acc, f) => acc + getFichaPhotos(f).length,
    0,
  );

  const totalFotosGavetasCarregadas = (gavetas || []).reduce(
    (acc, g) =>
      acc + (Array.isArray(g?.dados?.fotos) ? g.dados.fotos.length : 0),
    0,
  );

  const totalFotos = totalFotosFichas + totalFotosGavetasCarregadas;

  const gavetasFotosEmbutidas = fichasDaColecao.reduce(
    (acc, f) => acc + getFichaGavetaFotos(f).length,
    0,
  );

  const gavetasFotos = gavetasFotosEmbutidas + totalFotosGavetasCarregadas;

  return (
    <div className="photo-album-card" onClick={() => onOpenColecao(colecao)}>
      <div className="album-cover">
        {capa ? (
          <img src={capa} alt="Cover" />
        ) : (
          <div className="album-placeholder">
            <Camera size={20} />
            <span className="album-placeholder-text">Sem foto</span>
          </div>
        )}
        <div className="album-badge">{totalFotos} fotos</div>
      </div>
      <div className="album-info">
        <div className="album-title">
          {tituloColecao(colecao, fichasDaColecao)}
        </div>
        <div className="album-sub">
          {fichasDaColecao.length} ficha(s) · {colecao.descricao || "—"}
        </div>
      </div>
    </div>
  );
}

export default function PhotoBankColecoes({
  colecoes = [],
  fichas = [],
  onOpenColecao,
}) {
  return (
    <div className="photo-album-grid">
      {colecoes.map((colecao) => {
        const fichasDaColecao = fichas.filter(
          (f) => String(f.colecao_id) === String(colecao.id),
        );

        return (
          <ColecaoCard
            key={colecao.id}
            colecao={colecao}
            fichas={fichasDaColecao}
            onOpenColecao={onOpenColecao}
          />
        );
      })}
    </div>
  );
}
