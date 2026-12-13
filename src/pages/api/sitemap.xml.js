// pages/api/sitemap.xml.js
import { SitemapStream, streamToPromise } from "sitemap";
import { Readable } from "stream";
import { getProducts, productPath } from "@/services/products";
import { SITE } from "@/common/site";

const generateSitemap = async (req, res) => {
  const sitemap = [
    { url: "/", changefreq: "monthly", priority: 1.0 },
    { url: "/faq", changefreq: "yearly", priority: 0.8 },
    { url: "/nosotros", changefreq: "yearly", priority: 0.6 },
    { url: "/tienda", changefreq: "monthly", priority: 1.0 },
    { url: "/contacto", changefreq: "yearly", priority: 0.8 },
    { url: "/vende-tu-auto", changefreq: "monthly", priority: 0.8 },

  ];

  try {
    const products = await getProducts();
    products
      .filter((p) => p.lastAdded !== "Vendido")
      .forEach((p) =>
        sitemap.push({
          url: productPath(p),
          changefreq: "weekly",
          priority: 0.8,
          lastmod: p.updatedAt,
          img: p.images.slice(0, 5).map((url) => ({ url, title: `${p.name} ${p.year}` })),
        })
      );
  } catch (err) {
    console.error("Sitemap: no se pudieron obtener los productos", err);
  }

  const sitemapStream = new SitemapStream({
    hostname: SITE.url,
  });

  res.writeHead(200, {
    "Content-Type": "application/xml",
    "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
  });

  const xmlString = await streamToPromise(
    Readable.from(sitemap).pipe(sitemapStream)
  ).then((data) => data.toString());

  res.end(xmlString);
};

export default generateSitemap;