import { useEffect } from "react";
import { useBranding } from "@/hooks/use-branding";

const DEFAULT_FAVICONS = [
  { rel: "icon", href: "/images/branding/favicon.ico", type: undefined },
  {
    rel: "icon",
    href: "/images/branding/favicon-32x32.png",
    type: "image/png",
    sizes: "32x32",
  },
  {
    rel: "icon",
    href: "/images/branding/favicon-16x16.png",
    type: "image/png",
    sizes: "16x16",
  },
  { rel: "icon", href: "/images/branding/favicon.svg", type: "image/svg+xml" },
  { rel: "mask-icon", href: "/images/branding/favicon.svg" },
];

function applyFavicon(url: string | null) {
  const head = document.head;
  head.querySelectorAll("link[data-branding='favicon']").forEach((el) => {
    el.parentElement?.removeChild(el);
  });

  if (url) {
    head
      .querySelectorAll("link[rel~='icon'], link[rel='mask-icon']")
      .forEach((el) => {
        (el as HTMLLinkElement).dataset.brandingOriginal = "true";
        (el as HTMLLinkElement).remove();
      });
    const link = document.createElement("link");
    link.rel = "icon";
    link.href = url;
    link.dataset.branding = "favicon";
    head.appendChild(link);
    return;
  }

  if (head.querySelector("link[rel~='icon']")) {
    return;
  }
  for (const def of DEFAULT_FAVICONS) {
    const link = document.createElement("link");
    link.rel = def.rel;
    link.href = def.href;
    if (def.type) link.type = def.type;
    if (def.sizes) link.sizes = def.sizes;
    link.dataset.branding = "favicon";
    head.appendChild(link);
  }
}

export default function BrandingApplier() {
  const { branding } = useBranding();

  useEffect(() => {
    if (!branding) return;
    if (branding.app_name) {
      document.title = branding.app_name;
    } else {
      document.title = "Frigate";
    }
    applyFavicon(branding.favicon_url ?? null);
  }, [branding]);

  return null;
}
