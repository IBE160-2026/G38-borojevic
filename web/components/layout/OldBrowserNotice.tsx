"use client";

import { useSyncExternalStore } from "react";

const noSubscription = () => () => {};

/**
 * Runs in <head> before the body is drawn, as a plain script that every
 * browser can parse. A browser with the features Next.js 16 and Tailwind v4
 * need (RegExp lookbehind: Safari 16.4; color-mix(): Chrome and Edge 111) gets
 * `data-moderne-nettleser` on <html>, which hides the notice at once in CSS.
 * So a new browser on a slow connection never sees it while the scripts load
 * (#127). JavaScript off, or an older browser: no attribute, and the notice
 * shows after 4 s as before.
 */
export const MODERN_BROWSER_CHECK = `(function(){try{new RegExp("(?<=a)b");if(window.CSS&&CSS.supports&&CSS.supports("color","color-mix(in srgb, red, blue)")){document.documentElement.setAttribute("data-moderne-nettleser","")}}catch(e){}})();`;

/**
 * Says so when the page never comes alive: JavaScript is off, or the browser
 * is older than Next.js 16 supports (Safari 16.4, Chrome/Edge/Firefox 111).
 * Then the HTML and most of the styling load, but no row, button or form
 * works, and the user is stuck without knowing why.
 *
 * The server HTML holds the notice, hidden by CSS for the first seconds
 * (`.old-browser-notice` in globals.css). Once React runs in the browser the
 * client snapshot (true) replaces the server one (false) right after
 * hydration and removes it, so a working browser never shows it.
 */
export function OldBrowserNotice() {
  const alive = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  if (alive) return null;

  return (
    <div
      className="old-browser-notice"
      role="status"
      data-testid="old-browser-notice"
    >
      <p>
        <strong>Siden virker ikke i denne nettleseren.</strong> Knappene og
        lenkene i kurset, quizen og felthjelperen trenger JavaScript og en nyere
        nettleser: Safari 16.4, Chrome, Edge eller Firefox 111 eller nyere.
        Oppdater nettleseren, eller åpne siden i en annen.
      </p>
    </div>
  );
}
