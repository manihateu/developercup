import "@/styles/globals.css";
import { Header } from "@/widgets/Home/Hero/Header";
import type { AppProps } from "next/app";
import { useRouter } from "next/router";

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const isAdminPage = router.pathname.startsWith('/admin');

  return (
    <div className="">
      {!isAdminPage && <Header />}
      <Component {...pageProps} />
    </div>
  );
}
