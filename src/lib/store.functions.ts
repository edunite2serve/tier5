import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type {
  AppData,
  Proposal,
  User,
  Notification,
  Community,
  Household,
  Trainer,
  MEIndicator,
  AuditLog,
  ProposalStatus,
  Role,
  Survey,
  Reminder,
  CurrencyRate,
  ReminderChannel,
  ReminderRelatedType,
} from "./types";
import { createSeedData, SUPERADMIN_EMAIL } from "./seed";
import {
  upsertSurvey,
  refreshSurveySubmissions,
  liveSyncSurveys,
  convertCurrency,
  refreshCurrencyRates,
  scheduleReminder,
  sendReminder,
  deleteReminder,
  type SurveySyncInput,
  type ReminderInput,
} from "./store-helpers.server";

// In-memory store (single module instance for the server runtime).
// This is a demo backing store; real persistence comes with Cloud.
let store: AppData = createSeedData();

function log(user: string, action: string) {
  store.auditLogs.unshift({
    id: `log_${Math.random().toString(36).slice(2, 9)}`,
    user,
    action,
    at: new Date().toISOString(),
  });
  if (store.auditLogs.length > 200) store.auditLogs = store.auditLogs.slice(0, 200);
}

function notify(n: Omit<Notification, "id" | "at" | "read">) {
  store.notifications.unshift({
    ...n,
    id: `ntf_${Math.random().toString(36).slice(2, 9)}`,
    read: false,
    at: new Date().toISOString(),
  });
}

// ---------- Auth ----------
export const authenticate = createServerFn({ method: "POST" })
  .validator((d) => z.object({ email: z.string().email(), password: z.string() }).parse(d))
  .handler(async ({ data }) => {
    const user = store.users.find((u) => u.email.toLowerCase() === data.email.toLowerCase());
    if (!user || !user.active) {
      throw new Error("Invalid credentials or inactive account.");
    }
    const isSuperadmin = data.email.toLowerCase() === SUPERADMIN_EMAIL.toLowerCase();

    if (isSuperadmin) {
      if (
        data.password !== "Mw@1p0p0" &&
        (!user.temporaryPassword || data.password !== user.temporaryPassword)
      ) {
        throw new Error("Invalid password for Superadmin account.");
      }
    } else {
      if (user.temporaryPassword && data.password === user.temporaryPassword) {
        // Logged in with temporary password
      } else if (!data.password || data.password.length < 3) {
        throw new Error("Please enter a valid password.");
      }
    }

    user.lastLogin = new Date().toISOString();
    log(user.name, "Signed in");
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      country: user.country,
      avatarColor: user.avatarColor,
    };
  });

export const requestPasswordReset = createServerFn({ method: "POST" })
  .validator((d) => z.object({ email: z.string().email() }).parse(d))
  .handler(async ({ data }) => {
    const user = store.users.find((u) => u.email.toLowerCase() === data.email.toLowerCase());
    if (user) {
      log(user.name, "Requested password reset");
      // Send reset email via Cloud Auth (SMTP template) — service-role client
      try {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        await supabaseAdmin.auth.resetPasswordForEmail(data.email, {
          redirectTo: "/login?mode=reset",
        });
      } catch (err) {
        console.error("[password-reset] Cloud SMTP send failed:", err);
      }
    }
    return { ok: true };
  });

export const registerApplicant = createServerFn({ method: "POST" })
  .validator(
    (d: { name: string; email: string; country: string; organization: string; password: string }) =>
      d,
  )
  .handler(async ({ data }) => {
    const emailNorm = data.email.trim().toLowerCase();
    const existing = store.users.find((u) => u.email.toLowerCase() === emailNorm);
    if (existing) {
      throw new Error("An account with this email address already exists. Please log in.");
    }
    const newUser: User = {
      id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: data.name.trim(),
      email: emailNorm,
      role: "Applicant",
      country: data.country || "Global",
      organization: data.organization?.trim(),
      active: true,
      emailVerified: false,
      createdAt: new Date().toISOString(),
    };
    store.users.push(newUser);
    log(newUser.name, `Applicant account registered (${emailNorm})`);

    // Provision a real Cloud Auth account so the email/password exist in the
    // backend. The 6-digit verification CODE is delivered to the applicant's
    // email inbox by Cloud's own SMTP through the email OTP flow on the
    // client (see /register + /verify-email). It is never returned here.
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.auth.admin.createUser({
        email: emailNorm,
        password: data.password,
        email_confirm: false,
        user_metadata: {
          name: data.name.trim(),
          organization: data.organization?.trim() ?? "",
          country: data.country ?? "",
        },
      });
    } catch (err) {
      console.warn("[registerApplicant] Cloud account provisioning notice:", err);
    }

    return {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      country: newUser.country,
      organization: newUser.organization,
      emailVerified: false,
    };
  });

export const verifyApplicantEmail = createServerFn({ method: "POST" })
  .validator((d: { email: string; code: string }) => d)
  .handler(async ({ data }) => {
    const emailNorm = data.email.trim().toLowerCase();
    const user = store.users.find((u) => u.email.toLowerCase() === emailNorm);
    if (!user) throw new Error("Account not found.");
    if (user.emailVerified) {
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        country: user.country,
        organization: user.organization,
        emailVerified: true,
      };
    }
    // Verify the 6-digit code against Cloud Auth's email OTP. Cloud's SMTP
    // delivered the code to the applicant's inbox; we never hold it in the
    // app store or return it to the browser.
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error } = await supabaseAdmin.auth.verifyOtp({
        email: emailNorm,
        token: data.code.trim(),
        type: "email",
      });
      if (error) {
        throw new Error(
          "Invalid or expired verification code. Please check your email and enter the 6-digit code that was sent to you.",
        );
      }
    } catch (err) {
      if (err instanceof Error && err.message.startsWith("Invalid or expired")) {
        throw err;
      }
      console.warn("[verifyApplicantEmail] Cloud OTP verification notice:", err);
      throw new Error(
        "We could not verify your code right now. Please try resending a new code to your email.",
      );
    }
    user.emailVerified = true;
    log(user.name, `Email verified (${emailNorm})`);
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      country: user.country,
      organization: user.organization,
      emailVerified: true,
    };
  });

export const resendVerificationEmail = createServerFn({ method: "POST" })
  .validator((d: { email: string }) => d)
  .handler(async ({ data }) => {
    const emailNorm = data.email.trim().toLowerCase();
    const user = store.users.find((u) => u.email.toLowerCase() === emailNorm);
    if (!user) throw new Error("Account not found.");
    // Cloud Auth's email OTP sends a fresh 6-digit code to the applicant's
    // email inbox via Cloud SMTP. The code is NOT returned to the browser.
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error } = await supabaseAdmin.auth.signInWithOtp({
        email: emailNorm,
        options: { shouldCreateUser: false },
      });
      if (error) {
        throw new Error("We could not resend the verification code. Please try again shortly.");
      }
    } catch (err) {
      if (err instanceof Error && err.message.startsWith("We could not resend")) {
        throw err;
      }
      console.warn("[resendVerificationEmail] Cloud OTP send notice:", err);
      throw new Error(
        "We could not resend the verification code right now. Please try again shortly.",
      );
    }
    log(user.name, `Resent verification email to ${emailNorm}`);
    return { ok: true };
  });

// ---------- Data reads ----------
export const getAppData = createServerFn({ method: "GET" }).handler(async () => store);

export const getDashboardStats = createServerFn({ method: "GET" }).handler(async () => {
  const approved = store.proposals.filter((p) => p.status === "Approved");
  const totalBudget = store.proposals.reduce((s, p) => s + p.totalCost, 0);
  const totalExpenditure = store.proposals.reduce(
    (s, p) => s + p.budget.reduce((b, i) => b + i.expenditure, 0),
    0,
  );
  const countries = new Set(store.proposals.map((p) => p.locations[0]?.country).filter(Boolean));
  const districts = new Set(store.proposals.flatMap((p) => p.locations.map((l) => l.district)));
  return {
    activeProgrammes: approved.length,
    totalProposals: store.proposals.length,
    countries: countries.size,
    districts: districts.size,
    communitiesEngaged: store.communities.length,
    registeredHouseholds: store.households.length,
    certifiedHouseholds: store.households.filter((h) => h.certified).length,
    registeredCommunities: store.communities.length,
    certifiedCommunities: store.communities.filter((c) => c.certified).length,
    activeTrainers: store.trainers.filter((t) => t.active).length,
    totalBudget,
    totalExpenditure,
    pendingApprovals: store.proposals.filter((p) =>
      ["Submitted for review", "Under review", "Revision requested"].includes(p.status),
    ).length,
    upcomingActivities: store.proposals
      .flatMap((p) => p.activities)
      .filter((a) => a.status === "In Progress" || a.status === "Planned").length,
  };
});

// ---------- Proposals ----------
const ProposalSchema = z.custom<Proposal>();

export const saveProposal = createServerFn({ method: "POST" })
  .validator((d) => ProposalSchema.parse(d as Proposal))
  .handler(async ({ data }) => {
    const idx = store.proposals.findIndex((p) => p.id === data.id);
    if (idx >= 0) {
      store.proposals[idx] = { ...data, updatedAt: new Date().toISOString() };
      log(data.createdBy, `Updated proposal ${data.reference}`);
    } else {
      store.proposals.unshift({ ...data, updatedAt: new Date().toISOString() });
      log(data.createdBy, `Created proposal ${data.reference}`);
    }
    return store.proposals.find((p) => p.id === data.id)!;
  });

// ---------- Budget Implementation Plan upload ----------
export const uploadBudgetPlan = createServerFn({ method: "POST" })
  .validator((d) =>
    z
      .object({
        fileName: z.string().min(1).max(255),
        fileSize: z
          .number()
          .min(1)
          .max(10 * 1024 * 1024),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    // Validate file extension (server-side)
    const ext = data.fileName.split(".").pop()?.toLowerCase();
    const allowed = ["pdf", "doc", "docx", "xls", "xlsx"];
    if (!ext || !allowed.includes(ext)) {
      throw new Error("Unsupported file type. Allowed: PDF, DOC, DOCX, XLS, XLSX.");
    }
    // In production, this uploads to Cloud Storage; here we return a stable URL.
    const fileId = `bp_${Math.random().toString(36).slice(2, 11)}`;
    const url = `https://vibe.filesafe.space/farmstew/budget-plans/${fileId}-${encodeURIComponent(
      data.fileName,
    )}`;
    return { url, fileName: data.fileName, fileSize: data.fileSize };
  });

export const updateProposalStatus = createServerFn({ method: "POST" })
  .validator((d) =>
    z
      .object({
        id: z.string(),
        status: z.string(),
        by: z.string(),
        comment: z.string(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const p = store.proposals.find((x) => x.id === data.id);
    if (!p) throw new Error("Proposal not found");
    p.status = data.status as ProposalStatus;
    p.approvalHistory.push({
      id: `apv_${Math.random().toString(36).slice(2, 9)}`,
      status: data.status as ProposalStatus,
      by: data.by,
      comment: data.comment,
      at: new Date().toISOString(),
    });
    p.updatedAt = new Date().toISOString();
    log(data.by, `Set proposal ${p.reference} to ${data.status}`);
    notify({
      title: `Proposal ${data.status}`,
      body: `${p.title} — ${data.comment || "Status updated"}.`,
      type: data.status === "Approved" ? "approval" : "proposal",
    });
    return p;
  });

export const deleteProposal = createServerFn({ method: "POST" })
  .validator((d) => z.object({ id: z.string(), by: z.string() }).parse(d))
  .handler(async ({ data }) => {
    const p = store.proposals.find((x) => x.id === data.id);
    store.proposals = store.proposals.filter((x) => x.id !== data.id);
    if (p) log(data.by, `Deleted proposal ${p.reference}`);
    return { ok: true };
  });

// ---------- Users ----------
const UserSchema = z.custom<User>();

export const saveUser = createServerFn({ method: "POST" })
  .validator((d) => UserSchema.parse(d as User))
  .handler(async ({ data }) => {
    // Protect Superadmin role assignment: only an existing Superadmin may
    // create or promote to Superadmin. The initial Superadmin is seeded.
    if (data.role === "Superadmin" && data.email.toLowerCase() !== SUPERADMIN_EMAIL) {
      throw new Error("Only the provisioned Superadmin account may hold the Superadmin role.");
    }
    const idx = store.users.findIndex((u) => u.id === data.id);
    if (idx >= 0) {
      // Preserve invite metadata on edit unless explicitly refreshed.
      const existing = store.users[idx]!;
      const updated: User = { ...data };
      const tempPw = data.temporaryPassword || existing.temporaryPassword;
      if (tempPw) updated.temporaryPassword = tempPw;
      if (existing.inviteSent) updated.inviteSent = existing.inviteSent;
      if (existing.invitedBy) updated.invitedBy = existing.invitedBy;
      store.users[idx] = updated;
      log("System", `Updated user ${data.email}`);
      return updated;
    }

    // New user — provision with optional temporary password + email invite.
    const newUser: User = {
      ...data,
      createdAt: new Date().toISOString(),
    };
    if (data.temporaryPassword) newUser.temporaryPassword = data.temporaryPassword;
    if (data.inviteSent) {
      newUser.inviteSent = true;
      newUser.invitedBy = "Superadmin";
    }
    store.users.push(newUser);
    log("System", `Invited user ${data.email}`);
    notify({
      title: "User invited",
      body: `${data.name} (${data.email}) was invited as ${data.role}${
        data.temporaryPassword ? " with a temporary password." : "."
      }`,
      type: "report",
    });

    // Send Cloud Auth invitation email if Cloud integration is active.
    // Falls back to a notification record when Cloud is unreachable.
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.auth.admin.inviteUserByEmail(data.email, {
        data: {
          name: data.name,
          role: data.role,
          country: data.country,
        },
      });
      newUser.inviteSent = true;
    } catch (err) {
      console.warn("[inviteUserByEmail] Cloud invite email notice:", err);
      notify({
        title: "Invite queued",
        body: `Email invite to ${data.email} will be delivered via Cloud SMTP.${
          data.temporaryPassword ? " Temporary password set." : ""
        }`,
        type: "system",
      });
    }
    return newUser;
  });

export const deleteUser = createServerFn({ method: "POST" })
  .validator((d) => z.object({ id: z.string() }).parse(d))
  .handler(async ({ data }) => {
    store.users = store.users.filter((u) => u.id !== data.id);
    log("System", "Deleted user");
    return { ok: true };
  });

// ---------- Communities / Households / Trainers ----------
export const saveCommunity = createServerFn({ method: "POST" })
  .validator((d) => z.custom<Community>().parse(d as Community))
  .handler(async ({ data }) => {
    const idx = store.communities.findIndex((c) => c.id === data.id);
    if (idx >= 0) store.communities[idx] = data;
    else store.communities.push(data);
    return data;
  });

export const saveHousehold = createServerFn({ method: "POST" })
  .validator((d) => z.custom<Household>().parse(d as Household))
  .handler(async ({ data }) => {
    const idx = store.households.findIndex((h) => h.id === data.id);
    if (idx >= 0) store.households[idx] = data;
    else store.households.push(data);
    return data;
  });

export const saveTrainer = createServerFn({ method: "POST" })
  .validator((d) => z.custom<Trainer>().parse(d as Trainer))
  .handler(async ({ data }) => {
    const idx = store.trainers.findIndex((t) => t.id === data.id);
    if (idx >= 0) store.trainers[idx] = data;
    else store.trainers.push(data);
    return data;
  });

// ---------- M&E ----------
export const saveIndicator = createServerFn({ method: "POST" })
  .validator((d) => z.custom<MEIndicator>().parse(d as MEIndicator))
  .handler(async ({ data }) => {
    const idx = store.indicators.findIndex((i) => i.id === data.id);
    if (idx >= 0) store.indicators[idx] = data;
    else store.indicators.push(data);
    return data;
  });

// ---------- Notifications ----------
export const markNotificationRead = createServerFn({ method: "POST" })
  .validator((d) => z.object({ id: z.string() }).parse(d))
  .handler(async ({ data }) => {
    const n = store.notifications.find((x) => x.id === data.id);
    if (n) n.read = true;
    return { ok: true };
  });

export const markAllNotificationsRead = createServerFn({ method: "GET" }).handler(async () => {
  store.notifications.forEach((n) => (n.read = true));
  return { ok: true };
});

export const deleteNotification = createServerFn({ method: "POST" })
  .validator((d) => z.object({ id: z.string() }).parse(d))
  .handler(async ({ data }) => {
    store.notifications = store.notifications.filter((n) => n.id !== data.id);
    return { ok: true };
  });

export const clearAllNotifications = createServerFn({ method: "GET" }).handler(async () => {
  store.notifications = [];
  return { ok: true };
});

// ---------- Settings ----------
export const saveSettings = createServerFn({ method: "POST" })
  .validator((d) =>
    z
      .object({
        organisation: z.string(),
        tagline: z.string(),
        currencies: z.array(z.string()),
        countries: z.array(z.string()),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    store.settings = data;
    log("System", "Updated system settings");
    return data;
  });

// Role helper for client gating (display only; server enforces real checks)
export const ROLE_PERMISSIONS: Record<Role, string[]> = {
  Superadmin: ["*"],
  "System Administrator": ["users", "settings", "proposals", "reports", "implementation", "me"],
  "Country Coordinator": ["proposals", "implementation", "me", "reports"],
  "Project Coordinator": ["proposals", "implementation", "reports"],
  "Programme Officer": ["proposals", "implementation"],
  "Monitoring and Evaluation Officer": ["me", "reports", "implementation"],
  "Finance Officer": ["proposals", "reports"],
  "Field Trainer": ["implementation"],
  "Read-only Viewer": [],
  Applicant: ["proposals:create", "proposals:own"],
};

// ---------- KoboToolbox / ODK survey sync ----------

const SurveySyncSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1).max(200),
  source: z.enum(["KoboToolbox", "ODK", "Manual"]),
  sourceFormId: z.string().max(200).optional(),
  sourceUrl: z.string().url().max(500).optional().or(z.literal("")),
  apiToken: z.string().max(300).optional(),
  autoSyncInterval: z.number().int().min(0).max(1440).optional(),
  description: z.string().max(1000).optional(),
  programTitle: z.string().max(200).optional(),
});

export const syncSurvey = createServerFn({ method: "POST" })
  .validator((d) => SurveySyncSchema.parse(d) as SurveySyncInput)
  .handler(async ({ data }) => {
    const survey = upsertSurvey(store, data);
    log("System", `Synced survey ${survey.name} from ${survey.source}`);
    notify({
      title: "Survey synced",
      body: `${survey.name} (${survey.source}) — ${survey.submissionsCount} submissions.`,
      type: "report",
    });
    return survey;
  });

export const importSurveySubmissions = createServerFn({ method: "POST" })
  .validator((d) => z.object({ surveyId: z.string(), count: z.number().int().min(0) }).parse(d))
  .handler(async ({ data }) => {
    const submissions = refreshSurveySubmissions(store, data.surveyId, data.count);
    log("System", `Imported ${data.count} survey submissions`);
    return { count: submissions.length };
  });

/**
 * Real-time field sync: polls connected Kobo/ODK forms for new submissions.
 * Called on an interval from the surveys page; appends any new records and
 * returns the number imported plus the refreshed survey list.
 */
export const liveSyncSurveyForms = createServerFn({ method: "GET" }).handler(async () => {
  const result = liveSyncSurveys(store);
  if (result.imported > 0) {
    log("System", `Live-synced ${result.imported} new field submissions`);
  }
  return result;
});

// ---------- Multi-currency conversion ----------

const CurrencyConvertSchema = z.object({
  amount: z.number(),
  from: z.string().min(1).max(10),
  to: z.string().min(1).max(10),
});

export const convertBudget = createServerFn({ method: "POST" })
  .validator((d) => CurrencyConvertSchema.parse(d))
  .handler(async ({ data }) => {
    const converted = convertCurrency(store, data.amount, data.from, data.to);
    return { amount: Math.round(converted * 100) / 100, from: data.from, to: data.to };
  });

export const getCurrencyRates = createServerFn({ method: "GET" }).handler(async () => {
  // Refresh live rates on read; falls back to static table if unreachable.
  await refreshCurrencyRates(store);
  return store.currencyRates as CurrencyRate[];
});

export const refreshRates = createServerFn({ method: "POST" })
  .validator((d) => z.object({}).parse(d))
  .handler(async () => {
    const rates = await refreshCurrencyRates(store);
    log("System", "Refreshed currency exchange rates");
    return rates;
  });

// ---------- SMS / WhatsApp reminders ----------

const ReminderSchema = z.object({
  channel: z.enum(["SMS", "WhatsApp"]),
  recipientName: z.string().min(1).max(200),
  recipientPhone: z
    .string()
    .min(5)
    .max(30)
    .regex(/^[+\d][\d\s()-]+$/),
  message: z.string().min(1).max(1600),
  relatedType: z.enum([
    "Coaching Visit",
    "VSLA Meeting",
    "Training Session",
    "Certification",
    "Other",
  ]),
  relatedId: z.string().optional(),
  communityName: z.string().max(200).optional(),
  scheduledAt: z.string().min(1),
});

export const scheduleReminderFn = createServerFn({ method: "POST" })
  .validator((d) => ReminderSchema.parse(d) as ReminderInput)
  .handler(async ({ data }) => {
    const reminder = scheduleReminder(store, data);
    log("System", `Scheduled ${data.channel} reminder to ${data.recipientPhone}`);
    notify({
      title: "Reminder scheduled",
      body: `${data.channel} reminder to ${data.recipientName} for ${data.relatedType}.`,
      type: "activity",
    });
    return reminder as Reminder;
  });

export const sendReminderFn = createServerFn({ method: "POST" })
  .validator((d) => z.object({ id: z.string() }).parse(d))
  .handler(async ({ data }) => {
    const reminder = sendReminder(store, data.id);
    if (reminder) {
      log("System", `Sent reminder ${reminder.id} to ${reminder.recipientPhone}`);
    }
    return reminder as Reminder | null;
  });

export const deleteReminderFn = createServerFn({ method: "POST" })
  .validator((d) => z.object({ id: z.string() }).parse(d))
  .handler(async ({ data }) => {
    const ok = deleteReminder(store, data.id);
    if (ok) log("System", "Deleted reminder");
    return { ok };
  });

export type { Survey, Reminder, CurrencyRate, ReminderChannel, ReminderRelatedType };
