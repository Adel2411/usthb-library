"use client";

import { AlertTriangle } from "lucide-react";
import { Button, ExternalButton } from "@/components/ui/button";
import { site } from "@/config/site";
import { useI18n } from "@/i18n/i18n-provider";

/** Route error boundary. Nothing is sent anywhere unless the student chooses to open the prefilled issue. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const { messages } = useI18n();
  const t = messages.error;
  const message = error instanceof Error ? error.message : String(error);
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : "-";
  const issue = new URL(`${site.repository}/issues/new`);
  issue.searchParams.set("title", `Erreur : ${message}`.slice(0, 120));
  issue.searchParams.set("body", `Page: ${typeof window === "undefined" ? "" : window.location.href}\nMessage: ${message}\nDigest: ${digest}`);
  return (
    <section role="alert" className="flex flex-col items-start gap-3 rounded-xl border border-line bg-surface p-6">
      <AlertTriangle aria-hidden className="size-5 text-warning" strokeWidth={1.75} />
      <h1 className="text-xl text-fg">{t.title}</h1>
      <p className="text-sm text-fg-muted">{t.body}</p>
      <div className="flex gap-2">
        <Button variant="primary" onClick={retry}>{t.retry}</Button>
        <ExternalButton href={issue.toString()}>{t.report}</ExternalButton>
      </div>
    </section>
  );
}
