import type { Survey, SurveySubmission, CurrencyRate, Reminder } from "./types";
import { rid, yearsAgo } from "./seed-helpers";

// ===================== KoboToolbox / ODK survey sync =====================

export function makeSurveys(): Survey[] {
  return [
    {
      id: rid("srv"),
      name: "Household Baseline Survey",
      source: "KoboToolbox",
      sourceFormId: "aX9cH4QY2vE3sR1nM7kQ2d",
      sourceUrl: "https://kf.kobotoolbox.org",
      description: "Baseline socio-economic & agriculture survey for enrolled households.",
      programTitle: "Malawi Three-Year Community Resilience Programme",
      status: "Active",
      submissionsCount: 412,
      lastSyncedAt: yearsAgo(0),
      createdAt: yearsAgo(70),
      updatedAt: yearsAgo(1),
    },
    {
      id: rid("srv"),
      name: "Weekly Coaching Visit Form",
      source: "ODK",
      sourceFormId: "fs_coaching_v3",
      sourceUrl: "https://odk.farmstew.org",
      description: "Field trainer weekly coaching visit attendance & evidence form.",
      programTitle: "Malawi Three-Year Community Resilience Programme",
      status: "Active",
      submissionsCount: 1284,
      lastSyncedAt: yearsAgo(0),
      createdAt: yearsAgo(60),
      updatedAt: yearsAgo(2),
    },
    {
      id: rid("srv"),
      name: "VSLA Group Assessment",
      source: "KoboToolbox",
      sourceFormId: "bY7dI5PZ1wF4tS2oN8lR3e",
      sourceUrl: "https://kf.kobotoolbox.org",
      description: "Quarterly Village Savings & Loan group performance assessment.",
      programTitle: "Kenya Western Sanitation & Enterprise Programme",
      status: "Synced",
      submissionsCount: 96,
      lastSyncedAt: yearsAgo(1),
      createdAt: yearsAgo(45),
      updatedAt: yearsAgo(1),
    },
    {
      id: rid("srv"),
      name: "Household Certification Assessment",
      source: "ODK",
      sourceFormId: "fs_cert_v5",
      sourceUrl: "https://odk.farmstew.org",
      description: "Nine-area household certification assessment instrument.",
      programTitle: "Uganda Northern Region Food Security Programme",
      status: "Active",
      submissionsCount: 318,
      lastSyncedAt: yearsAgo(0),
      createdAt: yearsAgo(40),
      updatedAt: yearsAgo(3),
    },
    {
      id: rid("srv"),
      name: "Endline Impact Survey (Draft)",
      source: "KoboToolbox",
      sourceFormId: "cZ8eJ6QW3gH5uT3pO9mS4f",
      sourceUrl: "https://kf.kobotoolbox.org",
      description: "Endline impact measurement against baseline indicators.",
      programTitle: "Zambia Eastern Province Self-reliance Programme",
      status: "Draft",
      submissionsCount: 0,
      createdAt: yearsAgo(5),
      updatedAt: yearsAgo(5),
    },
  ];
}

export function makeSurveySubmissions(): SurveySubmission[] {
  return [
    {
      id: rid("sub"),
      surveyId: "srv-baseline",
      surveyName: "Household Baseline Survey",
      respondentName: "Banda Family",
      communityName: "Chinsapo",
      submittedAt: yearsAgo(3),
      formVersion: "1.2",
      payload: { household_size: 6, has_garden: "no", water_source: "borehole" },
      synced: true,
    },
    {
      id: rid("sub"),
      surveyId: "srv-coaching",
      surveyName: "Weekly Coaching Visit Form",
      respondentName: "Mwale Family",
      communityName: "Kaphuka",
      submittedAt: yearsAgo(1),
      formVersion: "3.0",
      payload: { attended: "yes", topics_covered: "sanitation, gardens", photos: 2 },
      synced: true,
    },
    {
      id: rid("sub"),
      surveyId: "srv-cert",
      surveyName: "Household Certification Assessment",
      respondentName: "Phiri Family",
      communityName: "Gulu North",
      submittedAt: yearsAgo(0),
      formVersion: "5.1",
      payload: { certified: "yes", score: 84, areas_passed: 8 },
      synced: true,
    },
    {
      id: rid("sub"),
      surveyId: "srv-vsla",
      surveyName: "VSLA Group Assessment",
      communityName: "Bungoma West",
      submittedAt: yearsAgo(2),
      formVersion: "2.0",
      payload: { members: 22, total_savings: 480000, loans_outstanding: 6 },
      synced: false,
    },
  ];
}

// ===================== Multi-currency conversion =====================

export function makeCurrencyRates(): CurrencyRate[] {
  const lastUpdated = new Date().toISOString();
  return [
    { code: "USD", name: "US Dollar", rateToUSD: 1, lastUpdated },
    { code: "MWK", name: "Malawian Kwacha", rateToUSD: 1735, lastUpdated },
    { code: "UGX", name: "Ugandan Shilling", rateToUSD: 3740, lastUpdated },
    { code: "KES", name: "Kenyan Shilling", rateToUSD: 129, lastUpdated },
    { code: "TZS", name: "Tanzanian Shilling", rateToUSD: 2535, lastUpdated },
    { code: "ZMW", name: "Zambian Kwacha", rateToUSD: 26.4, lastUpdated },
    { code: "EUR", name: "Euro", rateToUSD: 0.92, lastUpdated },
    { code: "GBP", name: "British Pound", rateToUSD: 0.79, lastUpdated },
  ];
}

// ===================== SMS / WhatsApp reminders =====================

export function makeReminders(): Reminder[] {
  return [
    {
      id: rid("rem"),
      channel: "WhatsApp",
      recipientName: "Banda Family",
      recipientPhone: "+265 991 22 33 44",
      message:
        "FARM STEW reminder: Your household coaching visit is scheduled for tomorrow 10:00 in Chinsapo. Please be available.",
      relatedType: "Coaching Visit",
      communityName: "Chinsapo",
      scheduledAt: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
      status: "Scheduled",
      createdAt: new Date().toISOString(),
    },
    {
      id: rid("rem"),
      channel: "WhatsApp",
      recipientName: "Kaphuka VSLA Group",
      recipientPhone: "+265 992 55 66 77",
      message:
        "FARM STEW: Your VSLA group meeting is this Friday at the community centre. Bring your savings books.",
      relatedType: "VSLA Meeting",
      communityName: "Kaphuka",
      scheduledAt: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
      status: "Scheduled",
      createdAt: new Date().toISOString(),
    },
    {
      id: rid("rem"),
      channel: "SMS",
      recipientName: "Phiri Family",
      recipientPhone: "+256 772 100 200",
      message:
        "FARM STEW: Weekly training session tomorrow 14:00 at Gulu North community hall. Topic: Productive gardens.",
      relatedType: "Training Session",
      communityName: "Gulu North",
      scheduledAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      status: "Sent",
      sentAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      providerResponse: "queued",
      createdAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    },
    {
      id: rid("rem"),
      channel: "SMS",
      recipientName: "Atieno Family",
      recipientPhone: "+254 712 345 678",
      message:
        "FARM STEW: Household certification assessment scheduled for next Monday. Please prepare your garden and sanitation facilities.",
      relatedType: "Certification",
      communityName: "Bungoma West",
      scheduledAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
      status: "Delivered",
      sentAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
      providerResponse: "delivered",
      createdAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
    },
    {
      id: rid("rem"),
      channel: "WhatsApp",
      recipientName: "Mwale Family",
      recipientPhone: "+265 993 88 99 00",
      message:
        "FARM STEW: Missed coaching visit reminder. Field trainer Peter will reschedule next week.",
      relatedType: "Coaching Visit",
      communityName: "Mpingu",
      scheduledAt: new Date(Date.now() - 30 * 3600 * 1000).toISOString(),
      status: "Failed",
      sentAt: new Date(Date.now() - 30 * 3600 * 1000).toISOString(),
      providerResponse: "invalid_number",
      createdAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
    },
  ];
}
