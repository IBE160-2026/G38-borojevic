import { AppShell } from "@/components/layout";

export default function Home() {
  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-reading flex-col gap-4 px-margin-mobile py-7">
        <h1 className="font-serif text-heading-1 text-ink">Felleklar</h1>
        <p>Appen er under bygging. Kurs, quiz og felthjelper kommer snart.</p>
      </div>
    </AppShell>
  );
}
