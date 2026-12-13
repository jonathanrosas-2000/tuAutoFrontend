"use client";
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import styles from "./ImageCarousel.module.css";
import TuAutoSeminiuevoLogo from "../../assets/Logo.svg";

interface ImageCarouselProps {
  images: string[];
  altText: string;
}

// useLayoutEffect solo en cliente (evita el warning en SSR)
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Carrusel nativo (sin librerías) con loop infinito:
 * - Swipe táctil / trackpad con CSS scroll-snap
 * - Flechas, teclado (← →), contador y miniaturas
 * - Pantalla completa al hacer clic en la imagen (Esc para cerrar)
 *
 * Loop: el track es [clon del último, ...imágenes, clon del primero].
 * Al caer en un clon se salta sin animación a la imagen real equivalente,
 * así del último al primero (y viceversa) se avanza solo una posición.
 */
const ImageCarousel = ({ images, altText }: ImageCarouselProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout>>();
  const [current, setCurrent] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  // Las miniaturas se cargan hasta que la foto principal ya terminó de cargar
  const [mainLoaded, setMainLoaded] = useState(false);

  const total = images.length;
  const loop = total > 1;
  const slides = loop ? [images[total - 1], ...images, images[0]] : images;
  const offset = loop ? 1 : 0; // posición en el track de la imagen real 0

  const toReal = useCallback(
    (pos: number) => (loop ? (pos - 1 + total) % total : pos),
    [loop, total]
  );

  const scrollToPos = useCallback((pos: number, smooth: boolean) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({
      left: pos * track.clientWidth,
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  /** Solo se descargan la foto actual y sus vecinas; el resto se carga al acercarse */
  const isNear = useCallback(
    (real: number) => {
      const d = Math.abs(real - current);
      return Math.min(d, total - d) <= 1;
    },
    [current, total]
  );

  /** index puede ser -1 o total: se anima hacia el clon y luego se corrige */
  const goTo = useCallback(
    (index: number, smooth = true) => {
      if (total === 0) return;
      const target = loop ? Math.max(-1, Math.min(total, index)) : (index + total) % total;
      // Saltos largos (miniaturas lejanas) sin animación: evita pasar por fotos aún sin cargar
      const far = Math.min(Math.abs(target - current), total - Math.abs(target - current)) > 1;
      scrollToPos(target + offset, smooth && !far);
      setCurrent((target + total) % total);
    },
    [loop, offset, scrollToPos, total, current]
  );

  // Si quedamos sobre un clon, saltamos a la imagen real conservando el desplazamiento
  const fixLoopPosition = useCallback(() => {
    const track = trackRef.current;
    if (!track || !loop) return;
    const width = track.clientWidth;
    const pos = Math.round(track.scrollLeft / width);
    if (pos === 0) {
      track.scrollTo({ left: track.scrollLeft + total * width, behavior: "auto" });
    } else if (pos === total + 1) {
      track.scrollTo({ left: track.scrollLeft - total * width, behavior: "auto" });
    }
  }, [loop, total]);

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const pos = Math.round(track.scrollLeft / track.clientWidth);
    const real = toReal(pos);
    if (real !== current) setCurrent(real);

    // Cuando el scroll termina (swipe, flecha o miniatura) corrige si está en un clon
    clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(fixLoopPosition, 120);
  };

  useEffect(() => () => clearTimeout(settleTimer.current), []);

  // Posición inicial: primera imagen real (no el clon)
  useIsoLayoutEffect(() => {
    setCurrent(0);
    scrollToPos(offset, false);
  }, [images, offset, scrollToPos]);

  // Mantiene visible la miniatura activa
  useEffect(() => {
    const thumb = thumbsRef.current?.children[current] as HTMLElement | undefined;
    thumb?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [current]);

  // Al entrar/salir de pantalla completa el ancho cambia: re-alinea la imagen actual
  useEffect(() => {
    scrollToPos(current + offset, false);
    document.body.style.overflow = fullscreen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullscreen]);

  // Re-alinea al cambiar el tamaño de la ventana
  useEffect(() => {
    const onResize = () => scrollToPos(current + offset, false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [current, offset, scrollToPos]);

  // Teclado global solo en pantalla completa
  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
      if (e.key === "ArrowRight") goTo(current + 1);
      if (e.key === "ArrowLeft") goTo(current - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen, current, goTo]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (fullscreen) return; // lo maneja el listener global
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(current + 1);
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(current - 1);
    }
  };

  if (total === 0) {
    return (
      <div className={styles.empty}>
        <Image src={TuAutoSeminiuevoLogo} alt="TuAutoSeminuevo logo" width={400} height={100} />
      </div>
    );
  }

  return (
    <div
      className={`${styles.carousel} ${fullscreen ? styles.fullscreen : ""}`}
      role="region"
      aria-roledescription="carrusel"
      aria-label={`Fotos de ${altText}`}
    >
      <div className={styles.viewport}>
        <div
          ref={trackRef}
          className={styles.track}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          tabIndex={0}
        >
          {slides.map((src, pos) => {
            const isClone = loop && (pos === 0 || pos === slides.length - 1);
            const real = toReal(pos);
            return (
              <div
                key={isClone ? `clone-${pos}` : src}
                className={styles.slide}
                aria-roledescription="diapositiva"
                aria-label={`${real + 1} de ${total}`}
                aria-hidden={isClone || real !== current}
              >
                {isNear(real) && (
                  <Image
                    src={src}
                    alt={`${altText} - foto ${real + 1}`}
                    fill
                    sizes={fullscreen ? "100vw" : "(max-width: 768px) 90vw, 60vw"}
                    priority={!isClone && real === 0}
                    quality={70}
                    className={styles.image}
                    onClick={() => setFullscreen(true)}
                    onLoad={() => !isClone && real === 0 && setMainLoaded(true)}
                    draggable={false}
                  />
                )}
              </div>
            );
          })}
        </div>

        {loop && (
          <>
            <button
              type="button"
              className={`${styles.arrow} ${styles.prev}`}
              onClick={() => goTo(current - 1)}
              aria-label="Foto anterior"
            >
              ‹
            </button>
            <button
              type="button"
              className={`${styles.arrow} ${styles.next}`}
              onClick={() => goTo(current + 1)}
              aria-label="Foto siguiente"
            >
              ›
            </button>
          </>
        )}

        <span className={styles.counter} aria-live="polite">
          {current + 1} / {total}
        </span>

        {fullscreen ? (
          <button
            type="button"
            className={styles.close}
            onClick={() => setFullscreen(false)}
            aria-label="Cerrar pantalla completa"
          >
            ✕
          </button>
        ) : (
          <button
            type="button"
            className={styles.expand}
            onClick={() => setFullscreen(true)}
            aria-label="Ver en pantalla completa"
          >
            ⛶
          </button>
        )}
      </div>

      {loop && (
        <div ref={thumbsRef} className={styles.thumbs}>
          {images.map((src, i) => (
            <button
              type="button"
              key={src}
              className={`${styles.thumb} ${i === current ? styles.thumbActive : ""}`}
              onClick={() => goTo(i)}
              aria-label={`Ver foto ${i + 1}`}
              aria-current={i === current}
            >
              {mainLoaded && (
                <Image src={src} alt="" fill sizes="96px" quality={40} className={styles.thumbImage} />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageCarousel;
