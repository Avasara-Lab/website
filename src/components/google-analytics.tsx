import Script from "next/script";
import { headers } from "next/headers";

export async function GoogleAnalytics({ measurementId }: { measurementId: string }) {
  if (!/^G-[A-Z0-9]+$/.test(measurementId)) return null;
  const pathname = (await headers()).get("x-pathname") ?? "";
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${measurementId}');`}
      </Script>
    </>
  );
}
