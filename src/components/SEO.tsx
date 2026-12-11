"use client";
import Head from "next/head";
import { useRouter } from "next/router";
import { SITE, absoluteUrl } from "@/common/site";
import { JsonLd, organizationJsonLd, truncate } from "@/common/seo";
import { ProductSchemaType } from "@/types/typing";

export interface SeoImage {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
}

export interface SeoMetaProps {
  title: string;
  description: string;
  keywords?: string[];
  subject?: string;
  /** Ruta canónica; por defecto la URL actual sin query string */
  path?: string;
  /** Imagen al compartir; por defecto la imagen del sitio */
  image?: SeoImage;
  /** Título/descripción específicos para la tarjeta al compartir */
  shareTitle?: string;
  shareDescription?: string;
  type?: "website" | "product";
  /** Precio para las etiquetas product:* de Open Graph */
  price?: number;
  availability?: "instock" | "oos" | "pending";
  jsonLd?: JsonLd[];
  noindex?: boolean;
  /** @deprecated se mantiene por compatibilidad; usa jsonLd */
  productSchema?: ProductSchemaType;
}

const SeoMeta = ({
  title,
  description,
  keywords = [],
  subject,
  path,
  image,
  shareTitle,
  shareDescription,
  type = "website",
  price,
  availability,
  jsonLd = [],
  noindex = false,
}: SeoMetaProps) => {
  const router = useRouter();
  const canonical = absoluteUrl(path ?? (router?.asPath ?? "/").split(/[?#]/)[0]);
  const fullTitle = `${title} | ${SITE.name}`;
  const metaDescription = truncate(description);
  const ogTitle = shareTitle ?? title;
  const ogDescription = truncate(shareDescription ?? description, 200);
  const ogImage: SeoImage = image ?? {
    url: absoluteUrl(SITE.defaultImage.path),
    width: SITE.defaultImage.width,
    height: SITE.defaultImage.height,
    alt: SITE.defaultImage.alt,
  };
  const schemas = [organizationJsonLd(), ...jsonLd];

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      {keywords.length > 0 && <meta name="keywords" content={keywords.join(", ")} />}
      {subject && <meta name="subject" content={subject} />}
      <meta name="copyright" content={SITE.name} />
      <meta name="language" content={SITE.language} />
      <meta
        name="robots"
        content={noindex ? "noindex,follow" : "index,follow,max-image-preview:large"}
      />
      <link rel="canonical" href={canonical} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="theme-color" content="#261f6c" />

      {/* Open Graph: WhatsApp, Facebook, Instagram, LinkedIn, Telegram… */}
      <meta property="og:type" content={type === "product" ? "product" : "website"} />
      <meta property="og:site_name" content={SITE.name} />
      <meta property="og:locale" content={SITE.locale} />
      <meta property="og:url" content={canonical} />
      <meta property="og:title" content={ogTitle} />
      <meta property="og:description" content={ogDescription} />
      <meta property="og:image" content={ogImage.url} />
      <meta property="og:image:secure_url" content={ogImage.url} />
      {ogImage.width && <meta property="og:image:width" content={String(ogImage.width)} />}
      {ogImage.height && <meta property="og:image:height" content={String(ogImage.height)} />}
      <meta property="og:image:alt" content={ogImage.alt ?? ogTitle} />
      {price !== undefined && (
        <>
          <meta property="product:price:amount" content={String(price)} />
          <meta property="product:price:currency" content={SITE.currency} />
          <meta property="product:condition" content="used" />
          {availability && <meta property="product:availability" content={availability} />}
        </>
      )}

      {/* X / Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={ogTitle} />
      <meta name="twitter:description" content={ogDescription} />
      <meta name="twitter:image" content={ogImage.url} />
      <meta name="twitter:image:alt" content={ogImage.alt ?? ogTitle} />

      {/* Datos estructurados (Google) */}
      {schemas.map((schema, i) => (
        <script
          key={`jsonld-${i}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
        />
      ))}
    </Head>
  );
};

export default SeoMeta;
