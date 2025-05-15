import "@/styles/globals.css";
import { Header } from "@/widgets/Home/Hero/Header";
import type { AppProps } from "next/app";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <div className="">
      <Header />
      <Component {...pageProps} />;
    </div>
  )
}
