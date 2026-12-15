"use client";

import { useSyncExternalStore } from "react";

const noSubscription = () => () => {};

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
