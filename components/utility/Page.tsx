import Footer from "../global/Footer";
import Head from "next/head";
import MobileNavbar from "../global/MobileNavbar";
import Navbar from "../global/Navbar";
import React from "react";
import { useRouter } from "next/router";
import Script from "next/script";

const ORIGIN = "https://www.harrisonwarburton.com";
const GA_ID = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS;
const OG_IMAGE = `${ORIGIN}/static/misc/og.png`;
const HOME_TITLE = "Harrison Warburton · Web developer in Manchester — WordPress sites & custom web apps";

function Page({ currentPage, meta: { title, desc, noindex }, children }: PageProps) {
  const router = useRouter();
  // A page's own title ("WeSharp", "Start a project") beats the section name, so every project and post
  // gets a distinct title in search results and link previews.
  const pageTitle =
    currentPage === "Home" ? HOME_TITLE : `${title && title !== "Home" ? title : currentPage} · Harrison Warburton`;
  const path = (router.asPath || "/").split(/[?#]/)[0];
  const url = `${ORIGIN}${path === "/" ? "" : path}`;
  return (
    <div
      className="relative z-[1] w-full m-auto flex flex-col items-center justify-start min-h-screen opening-box-animate-paddin text-white overflow-x-visible overflow-y-visible"
      style={{ maxWidth: "1200px" }}
    >
      <Head>
        <title>{pageTitle}</title>

        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/static/favicon/apple-touch-icon.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/static/favicon/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/static/favicon/favicon-16x16.png"
        />
        <link rel="manifest" href="/static/favicon/site.webmanifest" />
        <meta name="title" content={pageTitle} />
        <meta name="description" content={desc} />
        {noindex && <meta name="robots" content="noindex" />}
        <meta name="author" content="Harrison Warburton" />
        <link rel="canonical" href={url} />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Harrison Warburton" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={desc} />
        <meta property="og:image" content={OG_IMAGE} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={desc} />
        <meta name="twitter:image" content={OG_IMAGE} />
      </Head>
      {GA_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="gtag-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${GA_ID}', { page_path: window.location.pathname });`}
          </Script>
        </>
      )}
      <Script id="gtm" strategy="afterInteractive">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-KC3CN7V');`}
      </Script>
      <noscript
        dangerouslySetInnerHTML={{
          __html: `<iframe src="https://www.googletagmanager.com/ns.html?id=GTM-KC3CN7V"
height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
        }}
      ></noscript>

      <main className="p-5 w-full min-w-0 flex-1 text-center overflow-visible">
        <div className="hidden sm:block z-100">
          <Navbar currentPage={currentPage} />
        </div>
        <div className="-m-5 block sm:hidden z-100">
          <MobileNavbar currentPage={currentPage} />
        </div>
        {children}
      </main>
      <Footer />
    </div>
  );
}

export default Page;

type PageProps = {
  currentPage: string;
  meta: {
    title?: string;
    desc: string;
    noindex?: boolean;
  };
  children?: JSX.Element | JSX.Element[];
};
