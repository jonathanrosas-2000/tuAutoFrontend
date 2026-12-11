// pages/api/sitemap.xml.js
import { SitemapStream, streamToPromise } from "sitemap";
import { Readable } from "stream";
import { getProducts, productPath } from "@/services/products";

const generateSitemap = async (req, res) => {
  const sitemap = [
    { url: "/", changefreq: "monthly", priority: 1.0 },
    { url: "/faq", changefreq: "yearly", priority: 0.8 },
    { url: "/nosotros", changefreq: "yearly", priority: 0.6 },
    { url: "/tienda", changefreq: "monthly", priority: 1.0 },
    { url: "/contacto", changefreq: "yearly", priority: 0.8 },

  ];

  try {
    const products = await getProducts();
    products
      .filter((p) => p.lastAdded !== "Vendido")
      .forEach((p) =>
        sitemap.push({ url: productPath(p), changefreq: "weekly", priority: 0.6 })
      );
  } catch (err) {
    console.error("Sitemap: no se pudieron obtener los productos", err);
  }

  const sitemapStream = new SitemapStream({
    hostname: "https://tuautoseminuevo.com",
  });

  res.writeHead(200, {
    "Content-Type": "application/xml",
  });

  const xmlString = await streamToPromise(
    Readable.from(sitemap).pipe(sitemapStream)
  ).then((data) => data.toString());

  res.end(xmlString);
};

export default generateSitemap;