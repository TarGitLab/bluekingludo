"use client";

import { useEffect } from "react";

// Keep optional existing GA4 configuration without importing Next's
// third-party script component in the Cloudflare Worker render environment.
export default function Analytics({ gaId }) {
  useEffect(() => {
    if (typeof gaId !== "string" || !/^G-[A-Z0-9]+$/i.test(gaId)) return;
    if (document.getElementById("blueking-ga4")) return;
    const script = document.createElement("script");
    script.id = "blueking-ga4";
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gaId);
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", gaId);
    document.head.appendChild(script);
  }, [gaId]);
  return null;
}
