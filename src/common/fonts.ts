import { Poppins } from "next/font/google";

// Solo los pesos que usa el proyecto (300-700), sin itálicas.
export const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-poppins",
});
