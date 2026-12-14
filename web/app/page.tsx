import { StorageNotice } from "@/components/content";
import { AppShell } from "@/components/layout";
import { LandingStart } from "@/features/course/LandingStart";
import { loadCourse } from "@/lib/content";

// Story 1.5 (UX-DR28, UX-DR34, FR-3): the landing (S0). Static: no fetch,
// so it renders fully with api stopped. Story 2.4 (UX-DR5, UX-DR28, UX-DR29):
// the top shows the Stump and "Start kurset" on a first visit, or the
// greeting and "Fortsett" for a returning one, once this browser's progress
// is read. The text stays left and the Stump sits to the right on desktop.

const parts = [
  {
    title: "Kurs",
    text: "Korte steg med ett bilde, kort tekst og kilde. Du tar stegene i rekkefølge, også om du har felt trær før.",
  },
  {
    title: "Quiz",
    text: "Quizen åpner når du har gått gjennom hele kurset. Den har flere typer spørsmål, for eksempel flervalg, velg riktig bilde og sett stegene i rekkefølge. Du kan prøve så mange ganger du vil.",
  },
  {
    title: "Felthjelper",
    text: "Felthjelperen åpner når du har bestått quizen. Du svarer på faste spørsmål om treet og beskriver planen din. Du kan legge ved ett bilde. Felthjelperen er en maskin, ikke en instruktør.",
  },
];

const limits = [
  {
    lead: "Ikke et kursbevis.",
    text: "En bestått quiz er ikke et kursbevis. Felleklar gir ingen papirer på at du kan felle et tre.",
  },
  {
    lead: "Aldri grønt lys.",
    text: "Felleklar sier aldri at det er uten fare å felle et tre. Felthjelperen peker på risiko og stiller spørsmål, men gir aldri grønt lys til en felling.",
  },
  {
    lead: "Aldri mens du sager.",
    text: "Felleklar veileder deg ikke mens du sager. Motorsagen skal være av når du bruker Felthjelperen.",
  },
  {
    lead: "Ikke i stedet for et kurs.",
    text: "Felleklar erstatter ikke et formelt motorsagkurs. Ta et motorsagkurs, også om du har erfaring.",
  },
];

export default function Home() {
  // loadCourse() reads files on the server; the client gets plain ids.
  const steps = loadCourse().map(({ id }) => ({ id }));

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-page flex-col gap-7 px-margin-mobile py-7 wrap-break-word lg:px-6">
        <LandingStart steps={steps}>
          <p>
            Felleklar er et gratis kurs for deg som skal felle et tre med
            motorsag. Du leser kurset, tar en quiz, og først da åpner
            Felthjelperen.
          </p>
          <p>
            Tre ting går igjen hele veien: <em>tenk smart</em>,{" "}
            <em>ikke jobb alene</em> og <em>hode før muskler</em>. Metoden betyr
            mer enn kraft og utstyr.
          </p>
        </LandingStart>

        <section
          aria-labelledby="slik-virker-det"
          className="flex flex-col gap-5"
        >
          <h2
            id="slik-virker-det"
            className="font-serif text-heading-2 text-ink"
          >
            Slik virker det
          </h2>
          {/* The visible number is decoration; the <ol> gives the order. */}
          <ol className="grid max-w-reading gap-5 lg:max-w-none lg:grid-cols-3 lg:gap-6">
            {parts.map((part, index) => (
              <li
                key={part.title}
                className="flex flex-col gap-2 border-t border-bark-light/40 pt-4"
              >
                <div className="flex items-baseline gap-3">
                  <span
                    aria-hidden="true"
                    className="font-serif text-number text-moss-deep"
                  >
                    {index + 1}
                  </span>
                  <h3 className="font-serif text-title text-ink">
                    {part.title}
                  </h3>
                </div>
                <p>{part.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="aerlig-om-grensene"
          className="flex max-w-reading flex-col gap-4"
        >
          <h2
            id="aerlig-om-grensene"
            className="font-serif text-heading-2 text-ink"
          >
            Ærlig om grensene
          </h2>
          {/* role="list": Safari drops list semantics when list-style is none. */}
          <ul role="list" className="flex flex-col gap-3">
            {limits.map((limit) => (
              <li key={limit.lead}>
                <strong className="font-semibold">{limit.lead}</strong>{" "}
                {limit.text}
              </li>
            ))}
          </ul>
          <StorageNotice />
        </section>
      </div>
    </AppShell>
  );
}
