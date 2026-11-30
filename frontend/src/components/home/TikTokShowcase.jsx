import { useState, useRef, useEffect } from "react";
import { Sparkles, Film, ChevronLeft, ChevronRight } from "lucide-react";
import { TIKTOK_VIDEOS } from "../../data/tiktokVideos";
import "./TikTokShowcase.css";

export default function TikTokShowcase() {
  const scrollContainerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  if (!TIKTOK_VIDEOS || TIKTOK_VIDEOS.length === 0) {
    return null;
  }

  const checkScrollPosition = () => {
    const el = scrollContainerRef.current;
    if (!el) return;

    setCanScrollLeft(el.scrollLeft > 20);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 20);

    // Calcular índice aproximado del video activo para los indicadores
    const cardWidth = 280 + 20; // ancho de tarjeta + gap aproximado
    const newIndex = Math.round(el.scrollLeft / cardWidth);
    setActiveIndex(Math.min(Math.max(newIndex, 0), TIKTOK_VIDEOS.length - 1));
  };

  useEffect(() => {
    checkScrollPosition();
    const el = scrollContainerRef.current;
    if (el) {
      el.addEventListener("scroll", checkScrollPosition, { passive: true });
      window.addEventListener("resize", checkScrollPosition);
    }
    return () => {
      if (el) el.removeEventListener("scroll", checkScrollPosition);
      window.removeEventListener("resize", checkScrollPosition);
    };
  }, []);

  const handleScroll = (direction) => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const scrollAmount = 305; // 280px ancho tarjeta + 25px gap
    el.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  const scrollToCard = (index) => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const scrollAmount = index * 305;
    el.scrollTo({
      left: scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <section className="section tiktok-showcase-section" aria-label="Sección de videos de perfumería">
      <div className="container tiktok-container">
        {/* Cabecera editorial de la sección */}
        <div className="section-header-center">
          <span className="section-eyebrow">
            <Sparkles size={14} style={{ marginRight: 6, display: "inline-block", verticalAlign: "middle" }} />
            Contenido Audiovisual
          </span>
          <h2 className="section-title">Descubre el mundo de las fragancias</h2>
          <p className="section-subtitle">
            Videos, recomendaciones y tendencias del mundo de la perfumería.
          </p>
        </div>

        {/* Carrusel con Controles de Navegación */}
        <div className="tiktok-carousel-wrapper">
          {/* Botón Anterior */}
          <button
            type="button"
            className={`tiktok-nav-btn prev ${!canScrollLeft ? "disabled" : ""}`}
            onClick={() => handleScroll("left")}
            disabled={!canScrollLeft}
            aria-label="Ver video anterior"
          >
            <ChevronLeft size={20} />
          </button>

          {/* Track deslizable horizontalmente con scroll-snap */}
          <div
            ref={scrollContainerRef}
            className="tiktok-showcase-track"
            role="region"
            aria-label="Carrusel de videos"
          >
            {TIKTOK_VIDEOS.map((video, idx) => (
              <article
                key={video.id || video.tiktokId}
                className={`tiktok-card ${activeIndex === idx ? "active" : ""}`}
              >
                {/* Información superior */}
                <div className="tiktok-card-header">
                  <div className="tiktok-card-meta">
                    <span className="tiktok-tag">
                      {video.tag || "Perfumería"}
                    </span>
                    <div className="tiktok-icon-badge" title="Video de TikTok" aria-hidden="true">
                      <Film size={13} />
                    </div>
                  </div>
                  <h3 className="tiktok-card-title">{video.title}</h3>
                </div>

                {/* Reproductor TikTok embebido oficial */}
                <div className="tiktok-player-wrapper">
                  <iframe
                    className="tiktok-iframe"
                    width="280"
                    height="498"
                    src={`https://www.tiktok.com/player/v1/${video.tiktokId}?embed_from=webapp_share&music_info=1&description=1&autoplay=0&muted=1`}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share"
                    title={video.title || "Video de perfumes en TikTok"}
                    allowFullScreen
                    loading="lazy"
                  />
                </div>

                {/* Descripción inferior */}
                {video.description && (
                  <div className="tiktok-card-body">
                    <p className="tiktok-card-description">{video.description}</p>
                  </div>
                )}
              </article>
            ))}
          </div>

          {/* Botón Siguiente */}
          <button
            type="button"
            className={`tiktok-nav-btn next ${!canScrollRight ? "disabled" : ""}`}
            onClick={() => handleScroll("right")}
            disabled={!canScrollRight}
            aria-label="Ver siguiente video"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Indicadores de puntos inferiores para móvil y tablet */}
        {TIKTOK_VIDEOS.length > 1 && (
          <div className="tiktok-dots-wrapper" role="tablist" aria-label="Selector de video">
            {TIKTOK_VIDEOS.map((video, idx) => (
              <button
                key={`dot-${video.id || idx}`}
                type="button"
                className={`tiktok-dot ${activeIndex === idx ? "active" : ""}`}
                onClick={() => scrollToCard(idx)}
                aria-label={`Ir al video ${idx + 1}`}
                role="tab"
                aria-selected={activeIndex === idx}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
