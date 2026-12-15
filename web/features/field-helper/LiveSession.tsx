"use client";

import { useEffect, useRef, useState } from "react";

import { Notice } from "@/components/ui";
import type { CheckRequest } from "@/lib/api";
import type {
  PrivacyNotice,
  RiskCheckForm as RiskCheckFormContent,
  SafetyGate as SafetyGateText,
  SafetyTexts,
  ScenarioForm,
} from "@/lib/content/schemas";
import { ImageError, reencodeImage } from "@/lib/images";

import { AnswerView, ErrorView, PlanBubble, WaitingBubble } from "./AnswerView";
import { buildLiveRequest, safetyLines } from "./checkRun";
import { LivePhotoSlot, swapPhoto, type LivePhoto } from "./LivePhotoSlot";
import { RiskCheckForm } from "./RiskCheckForm";
import { HardStopScreen } from "./SafetyScreens";
import { SawOffStrip } from "./SawOffStrip";
import { newSessionId } from "./session";
import { useCheckRun } from "./useCheckRun";

/** The live privacy notice (UX-DR20), from content. */
export function PrivacyNoticeBlock({ privacy }: { privacy: PrivacyNotice }) {
  return (
    <div data-testid="privacy-notice">
      <Notice>
        <p className="font-bold">{privacy.title}</p>
        {privacy.lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </Notice>
    </div>
  );
}

/** The longest plan api takes (`PLAN_TEXT_MAX_LENGTH` in api/app/schemas.py). */
export const PLAN_MAX_LENGTH = 2000;

/** The plan field of the live S8: always labelled, never required. */
export function PlanField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="live-plan" className="text-label text-ink">
        Planen din
      </label>
      <span id="live-plan-help" className="text-meta text-ink-secondary">
        Skriv kort hvordan du tenker å felle treet.
      </span>
      <textarea
        id="live-plan"
        data-testid="plan-input"
        rows={4}
        maxLength={PLAN_MAX_LENGTH}
        aria-describedby="live-plan-help"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-tap-min w-full rounded-md border-2 border-ink bg-surface px-3 py-2 text-body text-ink"
      />
    </div>
  );
}

/**
 * The session after the gate in live mode (S8, S9, S10): the saw-off strip
 * first, pinned, then the privacy notice and the editable form with one photo
 * and a plan field. The photo lives in memory only and is dropped when the
 * answer arrives.
 */
export function LiveSession({
  gate,
  form: formContent,
  texts,
  privacy,
  onNewSession,
}: {
  gate: SafetyGateText;
  form: RiskCheckFormContent;
  texts: SafetyTexts;
  privacy: PrivacyNotice;
  onNewSession: () => void;
}) {
  const [sessionId] = useState(newSessionId);
  const [form, setForm] = useState<ScenarioForm>({});
  const [plan, setPlan] = useState("");
  const [photo, setPhoto] = useState<LivePhoto | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { state, warned, start } = useCheckRun();
  const heading = useRef<HTMLHeadingElement>(null);
  // The sent request, for "Prøv igjen"; cleared with the photo.
  const sent = useRef<CheckRequest | null>(null);
  // Only the latest chosen file may end up in the slot.
  const pickId = useRef(0);
  const preview = useRef<string | null>(null);

  const stopCodes = state.phase === "answer" ? state.response.hardStops : [];
  const stopped = stopCodes.length > 0;
  const screen = stopped ? "stop" : state.phase;
  useEffect(() => {
    heading.current?.focus({ preventScroll: screen !== "stop" });
  }, [screen]);

  // The photo is dropped after the response, and when the session ends.
  useEffect(() => {
    if (state.phase !== "answer") return;
    pickId.current += 1;
    sent.current = null;
    if (preview.current) URL.revokeObjectURL(preview.current);
    preview.current = null;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPhoto(null);
  }, [state.phase]);
  useEffect(
    () => () => {
      if (preview.current) URL.revokeObjectURL(preview.current);
    },
    [],
  );

  const pick = async (file: File) => {
    const id = ++pickId.current;
    setPhotoError(null);
    setBusy(true);
    try {
      const { dataBase64, previewUrl } = await reencodeImage(file);
      if (id !== pickId.current) {
        URL.revokeObjectURL(previewUrl);
        return;
      }
      const swapped = swapPhoto(photo, {
        name: file.name,
        dataBase64,
        previewUrl,
      });
      if (swapped.revoke) URL.revokeObjectURL(swapped.revoke);
      preview.current = previewUrl;
      setPhoto(swapped.photo);
    } catch (error) {
      if (id !== pickId.current) return;
      // The old photo (if any) stays; the refused one is never kept.
      setPhotoError(error instanceof ImageError ? error.message : null);
    } finally {
      if (id === pickId.current) setBusy(false);
    }
  };

  const remove = () => {
    pickId.current += 1;
    if (photo) URL.revokeObjectURL(photo.previewUrl);
    preview.current = null;
    setPhoto(null);
    setPhotoError(null);
    setBusy(false);
  };

  const send = () => {
    sent.current = buildLiveRequest(
      sessionId,
      form,
      plan,
      photo?.dataBase64 ?? null,
    );
    start(sent.current);
  };
  const retry = () => {
    if (sent.current) start(sent.current);
  };

  if (stopped && state.phase === "answer") {
    // S10: an instant swap, no answer, no input, and nothing is sent again.
    return (
      <div data-testid="field-helper-session" className="flex flex-1 flex-col">
        <SawOffStrip text={gate.strip} />
        <HardStopScreen
          lines={safetyLines(
            stopCodes,
            texts.hardStops,
            state.response.facts.diameterCm ?? null,
          )}
          headingRef={heading}
          onEnd={onNewSession}
        />
      </div>
    );
  }

  return (
    <div data-testid="field-helper-session" className="flex flex-col">
      <SawOffStrip text={gate.strip} />
      <div className="mx-auto flex w-full max-w-reading flex-col gap-5 px-margin-mobile py-7 wrap-break-word">
        <h1
          ref={heading}
          tabIndex={-1}
          className="font-serif text-heading-1 text-ink focus:outline-none"
        >
          Felthjelper
        </h1>
        {state.phase === "idle" && (
          <RiskCheckForm
            content={formContent}
            form={form}
            editable
            onChange={setForm}
            onSend={send}
            sendBlocked={busy}
            intro={<PrivacyNoticeBlock privacy={privacy} />}
            photo={
              <LivePhotoSlot
                photo={photo}
                busy={busy}
                error={photoError}
                onPick={pick}
                onRemove={remove}
              />
            }
            plan={<PlanField value={plan} onChange={setPlan} />}
          />
        )}
        {state.phase === "waiting" && (
          <>
            <PlanBubble text={plan} />
            <WaitingBubble slow={state.slow} onRetry={retry} />
          </>
        )}
        {state.phase === "error" && (
          <>
            <PlanBubble text={plan} />
            <ErrorView onRetry={retry} onEnd={onNewSession} />
          </>
        )}
        {/* Always rendered: the reply region is in the page before Send. */}
        <AnswerView
          planText={plan}
          response={state.phase === "answer" ? state.response : null}
          warned={warned}
          texts={texts}
          demo={false}
          onNewSession={onNewSession}
        />
      </div>
    </div>
  );
}
