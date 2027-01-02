import "@/styles/fonts.css";
import "@/styles/globals.css";
import "@/styles/admin.css";
import "@/styles/responsive.css";
import type { AppProps } from "next/app";
import { useRouter } from "next/router";
import { manrope, mono } from "@/styles/fonts";
import { ThemeProvider } from "@/lib/theme";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { AnalyticsTracker } from "@/components/site/AnalyticsTracker";

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const isAdminPage = router.pathname.startsWith("/admin");

  return (
    <ThemeProvider>
      <div className={manrope.variable + " " + mono.variable + " app"}>
        {!isAdminPage && (
          <>
            <a className="skip-link" href="#content">
              К содержанию
            </a>
            <SiteHeader />
          </>
        )}
        {isAdminPage ? (
          <Component {...pageProps} />
        ) : (
          <main id="content" className="site-main">
            <Component {...pageProps} />
          </main>
        )}
        {!isAdminPage && <SiteFooter />}
      </div>
      <AnalyticsTracker />
    </ThemeProvider>
  );
}
