import config from "@/common/config";
import { carType } from "@/types/typing";

// Shape returned by the CMS API (infra/src/models/Product.js)
export interface ApiProduct {
  _id: string;
  name: string; // marca, ej. "Chevrolet"
  carModel: string; // modelo, ej. "Beat Ls"
  year: number;
  price: number;
  description: string;
  mainImage: string;
  images?: string[];
  status: "active" | "inactive" | "sold" | "reserved";
  mileage: number;
  fuel: "gasoline" | "diesel" | "electric" | "hybrid" | "gas";
  transmission: "automatic" | "manual" | "cvt" | "semi-automatic";
  doors: number;
  motor: string;
  cityConsumption?: string;
  traction?: string;
  interiorColor?: string;
  exteriorColor?: string;
  location: string;
  createdAt: string;
  updatedAt: string;
}

const MORTGAGE_RATE = 0.2; // enganche del 20%
const RECENT_DAYS = 14;

const FUEL_LABELS: Record<ApiProduct["fuel"], string> = {
  gasoline: "gasolina",
  diesel: "diésel",
  electric: "eléctrico",
  hybrid: "híbrido",
  gas: "gas",
};

const toTransmission = (t: ApiProduct["transmission"]): carType["transmission"] =>
  t === "manual" ? "estandar" : "automatica";

const statusTag = (p: ApiProduct): string | undefined => {
  if (p.status === "sold") return "Vendido";
  if (p.status === "reserved") return "Apartado";
  const ageDays = (Date.now() - new Date(p.createdAt).getTime()) / 86_400_000;
  return ageDays <= RECENT_DAYS ? "Agregado recientemente" : undefined;
};

/** "Chevrolet", "Aveo LS", 2019 → "chevrolet-aveo-ls-2019" */
export const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // quita acentos
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const baseSlug = (p: ApiProduct) => slugify(`${p.name} ${p.carModel} ${p.year}`);

/**
 * Asigna un slug único a cada producto. Si dos autos generan el mismo slug,
 * el más antiguo conserva el limpio y los siguientes llevan un sufijo del id
 * (ej. chevrolet-aveo-ls-2019-c490). Se calcula sobre TODOS los productos
 * (incluidos inactivos) para que los slugs no cambien al ocultar uno.
 */
const buildSlugMap = (products: ApiProduct[]) => {
  const map = new Map<string, string>();
  const used = new Set<string>();
  [...products]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a._id.localeCompare(b._id))
    .forEach((p) => {
      let slug = baseSlug(p);
      if (used.has(slug)) slug = `${slug}-${p._id.slice(-4)}`;
      if (used.has(slug)) slug = `${baseSlug(p)}-${p._id}`;
      used.add(slug);
      map.set(p._id, slug);
    });
  return map;
};

export const mapApiProduct = (p: ApiProduct, slug?: string): carType => {
  const brand = p.name.trim();
  const model = p.carModel.trim();
  const fullName = `${brand} ${model}`;
  const images = [p.mainImage, ...(p.images ?? [])].filter(
    (img, i, arr) => !!img && arr.indexOf(img) === i
  );
  const color = p.exteriorColor ?? "";
  const transmission = toTransmission(p.transmission);
  const fuel = FUEL_LABELS[p.fuel] ?? p.fuel;

  const product: carType = {
    id: p._id,
    slug: slug ?? baseSlug(p),
    status: p.status === "inactive" ? undefined : p.status,
    model,
    location: p.location,
    engine: p.motor,
    fuelType: fuel,
    driveType: p.traction,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    name: fullName,
    brand,
    year: p.year,
    color,
    description: p.description,
    doors: p.doors,
    images,
    mileage: p.mileage,
    price: p.price,
    mortage: Math.round(p.price * MORTGAGE_RATE),
    type: "",
    transmission,
    extra: [],
    lastAdded: statusTag(p),
    highlights: {
      engine: p.motor,
      mpgCityHwy: p.cityConsumption,
      fuel: fuel as any,
      driveType: p.traction,
      interiorColor: p.interiorColor,
      exteriorColor: p.exteriorColor,
      transmission,
    },
    seoDetails: {
      title: `${fullName} ${p.year} seminuevo en venta`,
      description: p.description,
      keywords: [
        `${fullName} ${p.year}`,
        `${fullName} seminuevo`,
        `${brand} ${model} usado`,
        `${brand} en venta`,
        `${brand} seminuevo CDMX`,
        "Auto seminuevo",
        "Auto a crédito",
      ],
      subject: `Venta de ${fullName} ${p.year}`,
      productSchema: {
        id: p._id,
        additionalType: "https://schema.org/Vehicle",
        description: p.description,
        name: `${fullName} ${p.year}`,
        color,
        image: images.slice(0, 1),
        brand,
        price: p.price,
      },
    },
  };
  // Elimina campos `undefined` (Next.js no los puede serializar en props)
  return JSON.parse(JSON.stringify(product));
};

const apiUrl = (path: string) => {
  if (!config.api) throw new Error("La variable de entorno API no está configurada");
  return `${config.api.replace(/\/$/, "")}${path}`;
};

const fetchAllApiProducts = async (): Promise<ApiProduct[]> => {
  const res = await fetch(apiUrl("/products?limit=500&sortBy=createdAt&sortOrder=desc"));
  if (!res.ok) throw new Error(`Error al obtener productos: ${res.status}`);
  const json = await res.json();
  return json.data as ApiProduct[];
};

/** Productos visibles en la tienda (excluye los inactivos), con su slug. */
export const getProducts = async (): Promise<carType[]> => {
  const all = await fetchAllApiProducts();
  const slugs = buildSlugMap(all);
  return all
    .filter((p) => p.status !== "inactive")
    .map((p) => mapApiProduct(p, slugs.get(p._id)));
};

/** Busca un producto visible por su slug; null si no existe. */
export const getProductBySlug = async (slug: string): Promise<carType | null> => {
  const products = await getProducts();
  return products.find((p) => p.slug === slug) ?? null;
};

/** Ruta pública de un producto. */
export const productPath = (p: Pick<carType, "id" | "slug">) =>
  `/tienda/${p.slug ?? p.id}`;

export const isValidProductId = (id: string) => /^[a-f0-9]{24}$/i.test(id);
