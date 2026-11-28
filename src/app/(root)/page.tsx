import { InlineScript } from "@/components/inline-script";
import { storageKey } from "@/lib/storage-key";
import { basePath } from "@/lib/base-path";

// "/" → "/fr/" or "/en/": saved choice, then browser language, then French. docs/10-i18n.md §4.
const redirectScript = `(function(){var l;try{l=JSON.parse(localStorage.getItem(${JSON.stringify(storageKey("locale"))})||"null")}catch(e){}if(l!=="fr"&&l!=="en"){l=(navigator.languages||[navigator.language||""]).some(function(x){return /^en\\b/i.test(x)})&&!(navigator.languages||[]).some(function(x){return /^fr\\b/i.test(x)})?"en":"fr"}location.replace(${JSON.stringify(basePath)}+"/"+l+"/")})()`;

export default function RootRedirect() {
  return (
    <>
      <InlineScript html={redirectScript} />
      <noscript>
        <meta httpEquiv="refresh" content={`0; url=${basePath}/fr/`} />
      </noscript>
      <main className="flex min-h-dvh items-center justify-center gap-4 text-sm text-fg-muted">
        <a href={`${basePath}/fr/`} hrefLang="fr" className="underline">Français</a>
        <a href={`${basePath}/en/`} hrefLang="en" className="underline">English</a>
      </main>
    </>
  );
}
