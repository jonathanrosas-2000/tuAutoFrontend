import config from "@/common/config";
import { SITE, absoluteUrl } from "@/common/site";
import { formatPrice } from "@/helpers/priceFunction";
import { carType } from "@/types/typing";

/* ───────────────────────── Utilidades ───────────────────────── */

const MAX_DESCRIPTION = 160;

/** Recorta un texto a ~160 caracteres sin cortar palabras. */
export const truncate = (text: string, max = MAX_DESCRIPTION) => {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, clean.lastIndexOf(" ", max - 1))}…`;
};

const formatKm = (km: number) => `${km.toLocaleString("es-MX")} km`;

/** Mensualidad estimada (misma fórmula que las tarjetas de la tienda). */
export const monthlyPayment = (car: Pick<carType, "price" | "mortage">) =>
  Math.round(((car.price - car.mortage) * 1.8) / Number(config.default_months));

/**
 * Imagen optimizada para compartir: pasa la foto de S3 por el optimizador de
 * Next (máx. 1200 px, JPEG ~150 KB). WhatsApp no muestra imágenes pesadas.
 */
export const shareImageUrl = (src: string) =>
  absoluteUrl(`/_next/image?url=${encodeURIComponent(src)}&w=1200&q=75`);

export const productUrl = (car: Pick<carType, "id" | "slug">) =>
  absoluteUrl(`/tienda/${car.slug ?? car.id}`);

/* ───────────────────── Textos para compartir ───────────────────── */

/** Título de la tarjeta al compartir: "Chevrolet Aveo Ls 2019 · $165,000" */
export const productShareTitle = (car: carType) =>
  `${car.name} ${car.year} · ${formatPrice(car.price)}`;

/** Descripción que invita a ver el auto. */
export const productShareDescription = (car: carType) => {
  if (car.status === "sold") {
    return `Este ${car.name} ${car.year} ya encontró dueño 🎉 Descubre más autos seminuevos revisados en ${SITE.region} y encuentra el tuyo.`;
  }
  const facts = [
    `${car.year}`,
    formatKm(car.mileage),
    car.transmission === "estandar" ? "Estándar" : "Automático",
    car.location?.split(",")[0] || SITE.region,
  ].join(" · ");
  const reserved = car.status === "reserved" ? " (apartado)" : "";
  return `🚗 ${facts}${reserved}. Enganche desde ${formatPrice(car.mortage)} y mensualidades desde ${formatPrice(
    monthlyPayment(car)
  )}. ¡Agenda tu prueba de manejo o trae a tu mecánico!`;
};

/** Mensaje prellenado para compartir por WhatsApp. */
export const productShareMessage = (car: carType) =>
  `Mira este ${car.name} ${car.year} en ${SITE.name} 🚗 ${formatPrice(car.price)} · ${formatKm(
    car.mileage
  )}`;

/* ───────────────────────── JSON-LD ───────────────────────── */

export type JsonLd = Record<string, unknown>;

export const organizationJsonLd = (): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "AutoDealer",
  "@id": `${SITE.url}/#dealer`,
  name: SITE.name,
  url: SITE.url,
  logo: absoluteUrl("/favicon.svg"),
  image: absoluteUrl(SITE.defaultImage.path),
  description: SITE.description,
  telephone: `+${SITE.whatsapp}`,
  priceRange: "$$",
  address: {
    "@type": "PostalAddress",
    addressLocality: SITE.city,
    addressRegion: SITE.region,
    addressCountry: SITE.country,
  },
  areaServed: SITE.city,
});

export const breadcrumbJsonLd = (items: { name: string; path: string }[]): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});

const AVAILABILITY: Record<NonNullable<carType["status"]>, string> = {
  active: "https://schema.org/InStock",
  reserved: "https://schema.org/LimitedAvailability",
  sold: "https://schema.org/SoldOut",
};

/** Ficha schema.org/Car con su oferta (habilita resultados enriquecidos). */
export const vehicleJsonLd = (car: carType): JsonLd => {
  const url = productUrl(car);
  return {
    "@context": "https://schema.org",
    "@type": ["Product", "Car"],
    "@id": `${url}#vehicle`,
    url,
    name: `${car.name} ${car.year}`,
    description: truncate(car.description, 500),
    image: car.images.slice(0, 10),
    sku: car.id,
    brand: { "@type": "Brand", name: car.brand },
    manufacturer: { "@type": "Organization", name: car.brand },
    model: car.model ?? car.name,
    vehicleModelDate: String(car.year),
    productionDate: String(car.year),
    itemCondition: "https://schema.org/UsedCondition",
    mileageFromOdometer: {
      "@type": "QuantitativeValue",
      value: car.mileage,
      unitCode: "KMT",
    },
    color: car.color || undefined,
    vehicleInteriorColor: car.highlights?.interiorColor,
    numberOfDoors: car.doors,
    vehicleTransmission: car.transmission === "estandar" ? "Manual" : "Automática",
    fuelType: car.fuelType,
    driveWheelConfiguration: car.driveType,
    vehicleEngine: car.engine
      ? { "@type": "EngineSpecification", name: car.engine }
      : undefined,
    offers: {
      "@type": "Offer",
      url,
      price: car.price,
      priceCurrency: SITE.currency,
      availability: AVAILABILITY[car.status ?? "active"],
      itemCondition: "https://schema.org/UsedCondition",
      seller: { "@id": `${SITE.url}/#dealer` },
      areaServed: SITE.city,
    },
  };
};

/** Lista de autos de la tienda (schema.org/ItemList). */
export const carListJsonLd = (cars: carType[]): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Autos seminuevos en venta",
  numberOfItems: cars.length,
  itemListElement: cars.map((car, i) => ({
    "@type": "ListItem",
    position: i + 1,
    url: productUrl(car),
    name: `${car.name} ${car.year}`,
  })),
});
