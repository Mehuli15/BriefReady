
export interface ConfirmedItem {
  id: string;
  label: string;
  value: string;
  exactQuote: string;
  source: "Initially Confirmed" | "Clarified Later";
}

export interface UnclearItem {
  id: string;
  term: string;
  reason: string;
  exactQuote: string;
}

export interface MissingItem {
  id: string;
  field: string;
  question: string;
  priority: "Blocker" | "Nice-to-Know";
  resolvedValue?: string;
}

export interface SupersededItem {
  id: string;
  label: string;
  previousValue: string;
  previousQuote: string;
  currentValue: string;
  currentQuote: string;
  explanation: string;
}

export interface AuditResponse {
  projectTitle: string;
  confirmed: ConfirmedItem[];
  unclear: UnclearItem[];
  missing: MissingItem[];
  superseded: SupersededItem[];
  guardrailSuggestions: string[];
}
