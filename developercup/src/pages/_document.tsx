import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en">
      <Head title="DeveloperCup" >
<title>DeveloperCup — Разработка сложных веб-приложений и ПО на заказ</title>        <meta
          name="description"
          content="Студия DeveloperCup. Разрабатываем программное обеспечение, веб-приложения и MVP для стартапов и бизнеса. Фиксируем сроки и бюджет. Технический партнер для роста."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />

        {/* 3. Канонический URL - защита от дублей для SEO */}
        <link rel="canonical" href="https://developercup.tech/" />

        {/* 4. Open Graph для соцсетей и мессенджеров (ВИРУСНЫЙ МАРКЕТИНГ) */}
        <meta property="og:title" content="DeveloperCup — Технический партнер для вашего бизнеса" />
        <meta
          property="og:description"
          content="Превращаем вашу бизнес-идею в работающее и масштабируемое ПО. От концепции до запуска."
        />
        <meta property="og:url" content="https://developercup.ru" />
        <meta property="og:type" content="website" />
      </Head>
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
