import { storageKey } from "@/lib/storage-key";

/**
 * Inline <head> script: applies the saved theme before first paint (no flash).
 * See node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md.
 */
export const themeScript = `(function(){try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(storageKey("theme"))})||'"dark"');if(p==="system")p=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";if(p==="light"||p==="dark")document.documentElement.dataset.theme=p}catch(e){}})()`;
