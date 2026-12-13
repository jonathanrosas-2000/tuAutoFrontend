import type { AppProps } from "next/app";
import { poppins } from "@/common/fonts";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      {/* Expone la fuente de next/font como variable CSS global */}
      <style jsx global>{`
        :root {
          --font-poppins: ${poppins.style.fontFamily};
        }
      `}</style>
      <Component {...pageProps} />
    </>
  );
}
