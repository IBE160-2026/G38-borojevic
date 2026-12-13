import Link from "next/link";

import { AppShell } from "@/components/layout";

export default function NotFound() {
  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-reading flex-col gap-4 px-margin-mobile py-7">
        <h1 className="font-serif text-heading-1 text-ink">Fant ikke siden</h1>
        <p>Adressen finnes ikke i Felleklar.</p>
        <p>
          <Link href="/" className="inline-flex min-h-tap-min items-center">
            Til forsiden
          </Link>
        </p>
      </div>
    </AppShell>
  );
}
