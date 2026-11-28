import { useEffect } from "react";
import { SITE } from "@/content/site";

/**
 * Apply SEO metadata (from lib/seo.js) to <head>: title, description, canonical, robots, Open Graph,
 * Twitter card and JSON-LD. Pass `null`/`undefined` while data is still loading to leave the current
 * head alone — on a direct visit that's the prerendered head for this exact URL, which is correct.
 * A `description` of null keeps the existing description (used for locked lessons, whose full
 * description is only available in the prerendered HTML).
 */
export function useSeo(meta) {
  const key = meta ? JSON.stringify(meta) : null;
  useEffect(() => {
    if (!meta) return;
    // partial = the page's own data hasn't loaded (e.g. a locked lesson). If the static HTML was
    // prerendered for this exact URL, its head is richer and correct — leave it.
    if (meta.partial && document.querySelector('meta[name="oplearn:prerendered"]')?.content === meta.path) return;
    const url = SITE.url + (meta.canonical || meta.path || "/");
    document.title = meta.title;
    setMeta("name", "robots", meta.robots || "index, follow, max-image-preview:large");
    setLink("canonical", url);
    setMeta("property", "og:title", meta.title);
    setMeta("property", "og:url", url);
    setMeta("property", "og:type", meta.path?.startsWith("/learn/") ? "article" : "website");
    setMeta("name", "twitter:title", meta.title);
    if (meta.description) {
      setMeta("name", "description", meta.description);
      setMeta("property", "og:description", meta.description);
      setMeta("name", "twitter:description", meta.description);
    }
    const old = document.getElementById("seo-jsonld");
    if (meta.jsonLd) {
      const el = old || Object.assign(document.createElement("script"), { id: "seo-jsonld", type: "application/ld+json" });
      el.textContent = JSON.stringify(meta.jsonLd);
      if (!old) document.head.appendChild(el);
    } else if (old) {
      old.remove();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

function setMeta(attr, name, content) {
  let el = document.head.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}
