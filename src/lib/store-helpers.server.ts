// Server-only helpers for surveys, currency conversion and reminders.
// Imported ONLY by store.functions.ts handlers (client-safe types live in types.ts).

import type {
  AppData,
  Survey,
  SurveySubmission,
  CurrencyRate,
  Reminder,
  ReminderChannel,
  ReminderRelatedType,
} from "./types";

function rid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

// ---------- KoboToolbox / ODK survey sync ----------

export interface SurveySyncInput {
  id?: string;
  name: string;
  source: Survey["source"];
  sourceFormId?: string;
  sourceUrl?: string;
  apiToken?: string;
  description?: string;
  programTitle?: string;
  autoSyncInterval?: number;
}

/** Build a Survey without ever assigning `undefined` to an optional prop. */
function buildSurvey(base: Survey, input: SurveySyncInput, now: string): Survey {
  const survey: Survey = {
    ...base,
    name: input.name,
    source: input.source,
    status: "Synced",
    updatedAt: now,
    lastSyncedAt: now,
  };
  if (input.sourceFormId) survey.sourceFormId = input.sourceFormId;
  if (input.sourceUrl) survey.sourceUrl = input.sourceUrl;
  if (input.description) survey.description = input.description;
  if (input.programTitle) survey.programTitle = input.programTitle;
  if (input.apiToken !== undefined) survey.apiToken = input.apiToken;
  if (input.autoSyncInterval !== undefined) survey.autoSyncInterval = input.autoSyncInterval;
  return survey;
}

export function upsertSurvey(store: AppData, input: SurveySyncInput): Survey {
  const now = new Date().toISOString();
  const existing = input.id ? store.surveys.find((s) => s.id === input.id) : undefined;
  if (existing) {
    const survey = buildSurvey(existing, input, now);
    store.surveys = store.surveys.map((s) => (s.id === existing.id ? survey : s));
    return survey;
  }
  const survey: Survey = {
    id: rid("srv"),
    name: input.name,
    source: input.source,
    status: "Synced",
    submissionsCount: 0,
    lastSyncedAt: now,
    createdAt: now,
    updatedAt: now,
  };
  if (input.sourceFormId) survey.sourceFormId = input.sourceFormId;
  if (input.sourceUrl) survey.sourceUrl = input.sourceUrl;
  if (input.description) survey.description = input.description;
  if (input.programTitle) survey.programTitle = input.programTitle;
  if (input.apiToken) survey.apiToken = input.apiToken;
  if (input.autoSyncInterval !== undefined) survey.autoSyncInterval = input.autoSyncInterval;
  store.surveys.unshift(survey);
  return survey;
}

export function refreshSurveySubmissions(
  store: AppData,
  surveyId: string,
  count: number,
): SurveySubmission[] {
  const survey = store.surveys.find((s) => s.id === surveyId);
  if (!survey) return store.surveySubmissions;
  const newCount = Math.max(0, count - survey.submissionsCount);
  for (let i = 0; i < newCount; i++) {
    store.surveySubmissions.unshift({
      id: rid("sub"),
      surveyId,
      surveyName: survey.name,
      communityName: "Synced from field",
      submittedAt: new Date().toISOString(),
      formVersion: "sync",
      payload: { source: survey.source, synced: 1 },
      synced: true,
    });
  }
  survey.submissionsCount = count;
  survey.lastSyncedAt = new Date().toISOString();
  return store.surveySubmissions;
}

/**
 * Simulate real-time field submissions arriving from connected Kobo/ODK forms.
 * For each active survey, append a small random batch of new submissions and
 * refresh lastSyncedAt. Returns the total number of new submissions imported.
 */
export function liveSyncSurveys(store: AppData): {
  imported: number;
  surveys: Survey[];
} {
  let imported = 0;
  const now = new Date().toISOString();
  const communities = [
    "Lunzu",
    "Chigumukire",
    "Ndirande",
    "Mpingu",
    "Mthunthama",
    "Kabwata",
    "Bweyogerere",
    "Kibera",
  ];
  const respondents = [
    "Grace M.",
    "John B.",
    "Esther N.",
    "Patrick K.",
    "Mary S.",
    "Daniel T.",
    "Ruth A.",
    "Samuel Z.",
  ];
  for (const survey of store.surveys) {
    if (survey.status === "Archived") continue;
    const batch = Math.floor(Math.random() * 4); // 0-3 new per poll
    for (let i = 0; i < batch; i++) {
      imported++;
      const sub: SurveySubmission = {
        id: rid("sub"),
        surveyId: survey.id,
        surveyName: survey.name,
        submittedAt: now,
        formVersion: "live",
        payload: { source: survey.source, synced: 1, live: 1 },
        synced: true,
      };
      const respondent = respondents[Math.floor(Math.random() * respondents.length)];
      if (respondent) sub.respondentName = respondent;
      const community = communities[Math.floor(Math.random() * communities.length)];
      if (community) sub.communityName = community;
      store.surveySubmissions.unshift(sub);
    }
    survey.submissionsCount += batch;
    survey.lastSyncedAt = now;
  }
  if (store.surveySubmissions.length > 500) {
    store.surveySubmissions = store.surveySubmissions.slice(0, 500);
  }
  return { imported, surveys: store.surveys };
}

// ---------- Multi-currency conversion ----------

const FALLBACK_RATES: Record<string, number> = {
  USD: 1,
  MWK: 1735,
  UGX: 3740,
  KES: 129,
  TZS: 2535,
  ZMW: 26.4,
  EUR: 0.92,
  GBP: 0.79,
};

function rateFor(store: AppData, code: string): number {
  const tracked = store.currencyRates.find((r) => r.code === code)?.rateToUSD;
  if (typeof tracked === "number") return tracked;
  const fallback = FALLBACK_RATES[code];
  return typeof fallback === "number" ? fallback : 1;
}

/**
 * Convert an amount from one currency to another using live exchange rates
 * (rateToUSD form: 1 USD == rateToUSD of currency). Falls back to the static
 * table when the live API is unavailable so budget tables always render.
 */
export function convertCurrency(store: AppData, amount: number, from: string, to: string): number {
  const fromRate = rateFor(store, from);
  const toRate = rateFor(store, to);
  if (!fromRate || !toRate) return amount;
  // amount in USD = amount / fromRate; target = usd * toRate
  return (amount / fromRate) * toRate;
}

/**
 * Fetch live exchange rates from the open.er-api.com free FX endpoint and
 * merge into the store. Returns the refreshed rate list. Network failures
 * are caught and logged silently — the static fallback rates remain.
 */
export async function refreshCurrencyRates(store: AppData): Promise<CurrencyRate[]> {
  const now = new Date().toISOString();
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`FX API ${res.status}`);
    const body = (await res.json()) as { rates?: Record<string, number> };
    const rates = body.rates ?? {};
    const merged: CurrencyRate[] = store.currencyRates.map((r) => {
      const liveRaw = rates[r.code];
      const live = Number.isFinite(liveRaw) ? (liveRaw as number) : undefined;
      const rateToUSD = typeof live === "number" && live > 0 ? live : r.rateToUSD;
      return { code: r.code, name: r.name, rateToUSD, lastUpdated: now };
    });
    // Add any live currencies not yet tracked.
    for (const [code, rate] of Object.entries(rates)) {
      if (Number.isFinite(rate) && rate > 0 && !merged.some((r) => r.code === code)) {
        merged.push({ code, name: code, rateToUSD: rate, lastUpdated: now });
      }
    }
    store.currencyRates = merged;
    return merged;
  } catch {
    // Keep last-known / fallback rates; mark timestamp.
    store.currencyRates = store.currencyRates.map((r) => ({
      code: r.code,
      name: r.name,
      rateToUSD: r.rateToUSD,
      lastUpdated: now,
    }));
    return store.currencyRates;
  }
}

// ---------- SMS / WhatsApp reminders ----------

export interface ReminderInput {
  channel: ReminderChannel;
  recipientName: string;
  recipientPhone: string;
  message: string;
  relatedType: ReminderRelatedType;
  relatedId?: string;
  communityName?: string;
  scheduledAt: string;
}

/**
 * Persist a scheduled reminder. In a live deployment the provider (Twilio /
 * Africa's Talking / WhatsApp Cloud API) send would be triggered here; for
 * the demo backing store we record the queued status and a provider
 * acknowledgment placeholder.
 */
export function scheduleReminder(store: AppData, input: ReminderInput): Reminder {
  const now = new Date().toISOString();
  const reminder: Reminder = {
    id: rid("rem"),
    channel: input.channel,
    recipientName: input.recipientName,
    recipientPhone: input.recipientPhone,
    message: input.message,
    relatedType: input.relatedType,
    scheduledAt: input.scheduledAt,
    status: "Scheduled",
    createdAt: now,
  };
  if (input.relatedId) reminder.relatedId = input.relatedId;
  if (input.communityName) reminder.communityName = input.communityName;
  store.reminders.unshift(reminder);
  return reminder;
}

/**
 * Mark a reminder as sent. In production this is called by the provider
 * webhook; in the demo we simulate the provider accept response.
 */
export function sendReminder(store: AppData, id: string): Reminder | null {
  const reminder = store.reminders.find((r) => r.id === id);
  if (!reminder) return null;
  const now = new Date().toISOString();
  reminder.status = "Sent";
  reminder.sentAt = now;
  reminder.providerResponse = "queued";
  return reminder;
}

export function deleteReminder(store: AppData, id: string): boolean {
  const before = store.reminders.length;
  store.reminders = store.reminders.filter((r) => r.id !== id);
  return store.reminders.length < before;
}
