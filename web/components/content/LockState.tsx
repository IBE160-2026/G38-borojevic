import { ButtonLink, IconBadge } from "@/components/ui";

/**
 * Something locked (UX-DR15): dashed light-bark outline, padlock, a plain
 * sentence and the way forward as a button. Never greyed out.
 */
export function LockState({
  message,
  action,
}: {
  message: string;
  action: { href: string; label: string };
}) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-md border-2 border-dashed border-bark-light bg-surface p-5">
      <p className="flex items-center gap-3">
        <IconBadge kind="lock" label="Låst" size={24} />
        <span>{message}</span>
      </p>
      <ButtonLink href={action.href}>{action.label}</ButtonLink>
    </div>
  );
}
