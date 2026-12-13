"use client";
import { useEffect, useState } from "react";
import PrincipalLayout from "@/layout/PrincipalLayout";
import {
  SearchBar,
  Results,
  Loader,
  UnderMantainer,
  SeoMeta,
  Chatbot,
} from "@/components";
import "@/styles/globals.css";
import { carType } from "@/types/typing";
import { useRouter } from "next/router";
import type { GetStaticProps } from "next";
import { getProducts } from "@/services/products";
import { breadcrumbJsonLd, carListJsonLd, shareImageUrl } from "@/common/seo";

interface TiendaProps {
  productsFromDB: carType[];
}

// Se genera en `next build` y se regenera cada 60 s (ISR).
// Si la API falla al regenerar, Next conserva la última versión buena.
export const getStaticProps: GetStaticProps<TiendaProps> = async () => {
  return {
    props: { productsFromDB: await getProducts() },
    revalidate: 60,
  };
};

const Tienda = ({ productsFromDB }: TiendaProps) => {
  const router = useRouter();

  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedMileage, setSelectedMileage] = useState<[number, number]>([
    0, 125000,
  ]);
  const [filterProducts, setFilterProducts] = useState<any[]>([]);
  const [selectedYears, setSelectedYears] = useState<number[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (
      router.query.brand !== undefined &&
      typeof router.query.brand === "string"
    ) {
      setSelectedBrands([router.query.brand]);
    }
  }, [router.query.brand]);

  useEffect(() => {
    let aux = productsFromDB;
    if (!!searchTerm) {
      aux = aux.filter(
        (item: carType) =>
          item?.name.toLocaleLowerCase().includes(searchTerm) ||
          item?.brand.toLocaleLowerCase().includes(searchTerm)
      );
    }
    if (selectedYears.length > 0) {
      aux = aux.filter((item) => selectedYears.includes(item.year));
    }

    if (selectedBrands.length > 0) {
      aux = aux.filter((item) => selectedBrands.includes(item.brand));
    }

    if (selectedMileage[0] !== 0 || selectedMileage[1] !== 125000) {
      aux = aux.filter(
        (item) =>
          item.mileage >= selectedMileage[0] &&
          item.mileage <= selectedMileage[1]
      );
    }

    setFilterProducts(aux);
  }, [productsFromDB, searchTerm, selectedYears, selectedBrands, selectedMileage]);

  const yearsSet = new Set();
  const brandSet = new Set();

  const uniqueBrands = productsFromDB
    .map((product: carType) => {
      if (!brandSet.has(product.brand)) {
        brandSet.add(product.brand);
        return product.brand;
      }
      return null; // O puedes retornar undefined si prefieres
    })
    .filter((brand) => brand !== null);

  const uniqueYears = productsFromDB
    .map((product: carType) => {
      if (!yearsSet.has(product.year)) {
        yearsSet.add(product.year);
        return product.year;
      }
      return null; // O puedes retornar undefined si prefieres
    })
    .filter((year) => year !== null);

  const available = productsFromDB.filter((p) => p.status !== "sold");
  const brandList = uniqueBrands.slice(0, 4).join(", ");

  return (
    <PrincipalLayout>
      <SeoMeta
        title="Autos seminuevos en venta en CDMX"
        description={`${available.length} autos seminuevos disponibles en CDMX: ${brandList}. Enganche desde 20% y mensualidades hasta 48 meses. Trae a tu mecánico o agenda tu prueba de manejo.`}
        keywords={[
          "autos seminuevos",
          "autos usados CDMX",
          "comprar auto seminuevo",
          "autos a crédito",
          ...uniqueBrands.map((b) => `${b} seminuevo`),
        ]}
        subject="Compra de autos seminuevos"
        path="/tienda"
        shareTitle={`🚗 ${available.length} autos seminuevos listos para ti`}
        shareDescription={`${brandList} y más. Enganche desde 20%, mensualidades hasta 48 meses y entrega en 24 horas. ¡Encuentra tu próximo auto!`}
        image={
          available[0]?.images[0]
            ? {
                url: shareImageUrl(available[0].images[0]),
                alt: "Autos seminuevos en venta en TuAutoSeminuevo.com",
              }
            : undefined
        }
        jsonLd={[
          carListJsonLd(productsFromDB),
          breadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Tienda", path: "/tienda" },
          ]),
        ]}
      />
      <Chatbot
        message={`🌟 ¡Bienvenido! ¿Te interesa alguno de nuestros autos? 🚗`}
        whatsAppMessage={`¡Hola! Estoy interesado(a) en uno de sus vehiculos`}
      />
      {loading ? (
        <Loader />
      ) : (
        <>
          {productsFromDB.length > 0 ? (
            <>
              <SearchBar
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
              />
              <Results
                products={filterProducts}
                brands={uniqueBrands}
                years={uniqueYears}
                selectedBrands={selectedBrands}
                setSelectedBrands={setSelectedBrands}
                selectedYears={selectedYears}
                setSelectedYears={setSelectedYears}
                selectedMileage={selectedMileage}
                setSelectedMileage={setSelectedMileage}
              />
              <p className="legend">
                * Los precios de nuestros productos están sujetos a condiciones
                específicas, incluyendo el tipo de financiamiento y otras
                variables relevantes. Para obtener una cotización precisa y
                personalizada, le recomendamos que se ponga en contacto con uno
                de nuestros asesores.
              </p>
            </>
          ) : (
            <UnderMantainer />
          )}
        </>
      )}
    </PrincipalLayout>
  );
};

export default Tienda;
