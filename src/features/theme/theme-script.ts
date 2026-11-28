import { storageKey } from "@/lib/storage-key";

/**
 * Inline <head> script: applies the saved theme before first paint (no flash). Dark unless "light" is saved.
 * See node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md.
 */
export const themeScript = `(function(){try{if(JSON.parse(localStorage.getItem(${JSON.stringify(storageKey("theme"))}))==="light")document.documentElement.dataset.theme="light"}catch(e){}})()`;
