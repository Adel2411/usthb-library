// Posts answers to a Google Form's formResponse endpoint (see src/config/forms.ts).
import { forms } from "@/config/forms";

type FormName = keyof typeof forms;
export type FormValues<F extends FormName> = Partial<Record<keyof (typeof forms)[F]["fields"], string>>;

/** URL-encoded body Google Forms expects: one entry.N per answered question. */
export function formBody<F extends FormName>(name: F, values: FormValues<F>): URLSearchParams {
  const fields: Record<string, string> = forms[name].fields;
  const body = new URLSearchParams();
  for (const [key, value] of Object.entries(values) as [string, string | undefined][]) {
    const entry = fields[key];
    if (entry && value?.trim()) body.append(entry, value.trim());
  }
  return body;
}

/**
 * Google doesn't send CORS headers, so the request is `no-cors`: the response is opaque.
 * A resolved fetch means Google received it; a rejection means the network failed (offline).
 */
export async function sendForm<F extends FormName>(name: F, values: FormValues<F>): Promise<void> {
  await fetch(forms[name].action, { method: "POST", mode: "no-cors", body: formBody(name, values) });
}
