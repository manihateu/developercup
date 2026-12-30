import { Html, Head, Main, NextScript } from "next/document";

const themeScript = `(function(){try{var t=localStorage.getItem("dc-theme");if(t!=="dark"){t="light";}var r=document.documentElement;r.dataset.theme=t;r.style.colorScheme=t;}catch(e){document.documentElement.dataset.theme="light";}})();`;

export default function Document() {
  return (
    <Html lang="ru" data-theme="light" data-type="service">
      <Head>
        <title>DeveloperCup — веб-студия полного цикла</title>
        <meta
          name="description"
          content="Веб-студия DeveloperCup: сайты, мобильные приложения, дизайн и инфраструктура. Проектируем, разрабатываем и запускаем."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="page-type" content="service" />
        <meta name="site-kind" content="other" />
        <meta name="theme-color" content="#ffffff" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="canonical" href="https://developercup.tech/" />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="ru_RU" />
        <meta property="og:site_name" content="DeveloperCup" />
        <meta property="og:title" content="DeveloperCup — веб-студия полного цикла" />
        <meta
          property="og:description"
          content="Сайты, мобильные приложения, дизайн и инфраструктура. Работаем от первой схемы до запуска."
        />
        <meta property="og:url" content="https://developercup.tech/" />
        <link rel="preload" href="/fonts/manrope-cyrillic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/jetbrains-mono-cyrillic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/jetbrains-mono-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
