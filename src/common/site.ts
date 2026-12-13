/** Datos globales del sitio usados por SEO, Open Graph y JSON-LD. */
export const SITE = {
  name: "TuAutoSeminuevo.com",
  shortName: "TuAutoSeminuevo",
  url: (process.env.SITE_URL || "https://tuautoseminuevo.com").replace(/\/$/, ""),
  locale: "es_MX",
  language: "es-MX",
  tagline: "Compra · Venta · Cambio de autos seminuevos",
  description:
    "Autos seminuevos revisados en CDMX. Llévate el tuyo con enganche desde 20% y mensualidades hasta 48 meses. Trae a tu mecánico o agenda tu prueba de manejo.",
  /** Imagen por defecto al compartir (ruta dentro de /public) */
  defaultImage: { path: "/car.png", width: 1075, height: 652, alt: "Autos seminuevos en TuAutoSeminuevo.com" },
  whatsapp: "5215635373026",
  city: "Ciudad de México",
  region: "CDMX",
  country: "MX",
  currency: "MXN",
} as const;

/** Convierte una ruta relativa en URL absoluta del sitio. */
export const absoluteUrl = (path = "/") =>
  /^https?:\/\//.test(path) ? path : `${SITE.url}${path.startsWith("/") ? "" : "/"}${path}`;
