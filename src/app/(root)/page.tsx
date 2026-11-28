import { InlineScript } from "@/components/inline-script";
import { storageKey } from "@/lib/storage-key";
import { basePath } from "@/lib/base-path";

// "/" redirects to the saved language, English by default. docs/15-ux-research.md D3.
const redirectScript = `(function(){var l="en";try{if(JSON.parse(localStorage.getItem(${JSON.stringify(storageKey("locale"))}))==="fr")l="fr"}catch(e){}location.replace(${JSON.stringify(basePath)}+"/"+l+"/")})()`;

export default function RootRedirect() {
  return (
    <>
      <InlineScript html={redirectScript} />
      <noscript>
        <meta httpEquiv="refresh" content={`0; url=${basePath}/en/`} />
      </noscript>
      <main className="flex min-h-dvh items-center justify-center gap-4 text-sm text-fg-muted">
        <a href={`${basePath}/en/`} hrefLang="en" className="underline">English</a>
        <a href={`${basePath}/fr/`} hrefLang="fr" className="underline">Français</a>
      </main>
    </>
  );
}
