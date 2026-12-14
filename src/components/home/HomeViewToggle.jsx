import { LayoutList, Images, BarChart3, CalendarClock } from "lucide-react";

const sliderPosition = {
  list: "var(--toggle-pad)",
  prazos: "calc(25% + var(--toggle-pad))",
  gallery: "calc(50% + var(--toggle-pad))",
  dashboard: "calc(75% + var(--toggle-pad))",
};

export default function HomeViewToggle({
  viewMode,
  setViewMode,
  toggleRef,
  handleTouchStart,
  handleTouchMove,
  handleTouchEnd,
  selectedColecao,
}) {
  if (selectedColecao) return null;

  return (
    <div
      className="home-view-toggle"
      ref={toggleRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="view-toggle-slider"
        style={{
          left: sliderPosition[viewMode],
        }}
      />

      <button
        onClick={() => setViewMode("list")}
        className={`view-toggle-btn ${viewMode === "list" ? "active" : ""}`}
      >
        <LayoutList size={16} />
        Relatórios
      </button>

      <button
        onClick={() => setViewMode("prazos")}
        className={`view-toggle-btn ${viewMode === "prazos" ? "active" : ""}`}
      >
        <CalendarClock size={16} />
        Prazos
      </button>

      <button
        onClick={() => setViewMode("gallery")}
        className={`view-toggle-btn ${viewMode === "gallery" ? "active" : ""}`}
      >
        <Images size={16} />
        Fotos
      </button>

      <button
        onClick={() => setViewMode("dashboard")}
        className={`view-toggle-btn ${viewMode === "dashboard" ? "active" : ""}`}
      >
        <BarChart3 size={16} />
        Métricas
      </button>
    </div>
  );
}
