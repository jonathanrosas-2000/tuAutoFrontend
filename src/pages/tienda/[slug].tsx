import PrincipalLayout from "@/layout/PrincipalLayout";
import {
  ProductHeadBar,
  ProductContainer,
  Chatbot,
  GeneralBanner,
} from "@/components";
import "@/styles/globals.css";
import type { GetStaticPaths, GetStaticProps } from "next";
import { carType } from "@/types/typing";
import {
  getProducts,
  isValidProductId,
  productPath,
} from "@/services/products";

/** Segundos tras los cuales Next regenera la página en segundo plano (ISR). */
const REVALIDATE_SECONDS = 60;

interface ProductPageProps {
  product: carType;
}

/** En `next build` se genera una página por cada auto: /tienda/marca-modelo-año */
export const getStaticPaths: GetStaticPaths = async () => {
  const products = await getProducts();
  return {
    paths: products.map((p) => ({ params: { slug: p.slug! } })),
    // Autos nuevos (creados después del build) se generan en la primera visita
    fallback: "blocking",
  };
};

export const getStaticProps: GetStaticProps<ProductPageProps> = async ({
  params,
}) => {
  const slug = String(params?.slug ?? "");
  const products = await getProducts();

  const product = products.find((p) => p.slug === slug);
  if (product) {
    return { props: { product }, revalidate: REVALIDATE_SECONDS };
  }

  // URLs anteriores con el id de MongoDB → redirigir a la URL con slug
  if (isValidProductId(slug)) {
    const byId = products.find((p) => p.id === slug);
    if (byId) {
      return { redirect: { destination: productPath(byId), permanent: true } };
    }
  }

  // Slug inexistente (auto eliminado/inactivo o URL vieja) → tienda
  return {
    redirect: { destination: "/tienda", permanent: false },
    revalidate: REVALIDATE_SECONDS,
  };
};

const ProductPage = ({ product }: ProductPageProps) => {
  return (
    <PrincipalLayout>
      <ProductHeadBar name={product.name} id={product.slug ?? product.id} />
      <div className="generalBannerWrapper">
        <GeneralBanner type="alert">
          Te ofrecemos la total libertad de traer a tu mecánico para una
          inspección detallada o de programar una prueba de manejo. Queremos
          que compruebes por ti mismo la calidad de nuestros vehículos.
        </GeneralBanner>
      </div>
      <ProductContainer key={product.id} product={product} />
      <Chatbot
        message={`🌟 ¿Te interesó nuestro ${product.name} ${product.year}? 🚗`}
        whatsAppMessage={`¡Hola! Estoy interesado(a) en ${product.name} del ${product.year} que vi publicado en su sitio, ¿Pueden darme más informes?`}
      />
    </PrincipalLayout>
  );
};

export default ProductPage;
