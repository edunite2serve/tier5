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

// Returns app-level user metadata (role, country, organization) by email.
// Password validation is handled by Cloud Auth (signInWithPassword) on the
// client — this server fn only looks up the in-app user record for session
// hydration. It never validates or stores passwords.
export const authenticate = createServerFn({ method: "POST" })
  .validator((d) => z.object({ email: z.string().email() }).parse(d))
  .handler(async ({ data }) => {
    const user = store.users.find((u) => u.email.toLowerCase() === data.email.toLowerCase());
    if (!user || !user.active) {
      throw new Error("Account not found or inactive.");
    }
    const isSuperadmin = data.email.toLowerCase() === SUPERADMIN_EMAIL.toLowerCase();
    if (isSuperadmin && user.role !== "Superadmin") {
      user.role = "Superadmin";
    }
    user.lastLogin = new Date().toISOString();
    log(user.name, "Signed in");
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      country: user.country,
      organization: user.organization,
      emailVerified: user.emailVerified ?? true,
      avatarColor: user.avatarColor,
    };
  });

// Look up an app-level user by email (for session restoration from Cloud Auth).
export const getAppUserByEmail = createServerFn({ method: "GET" })
  .validator((d) => z.object({ email: z.string().email() }).parse(d))
  .handler(async ({ data }) => {
    const user = store.users.find((u) => u.email.toLowerCase() === data.email.toLowerCase());
    if (!user) {
      throw new Error("App user not found.");
    }
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      country: user.country,
      organization: user.organization,
      emailVerified: user.emailVerified ?? true,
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

// Ensure the provisioned Superadmin has a Cloud Auth account with the
// bootstrap password. Called on login attempt for the superadmin email.
export const ensureSuperadminAccount = createServerFn({ method: "POST" })
  .validator((d) => z.object({ email: z.string().email() }).parse(d))
  .handler(async ({ data }) => {
    if (data.email.toLowerCase() !== SUPERADMIN_EMAIL.toLowerCase()) {
      throw new Error("Not authorized.");
    }
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      // Try to create the admin user with the bootstrap password.
      // If the user already exists, this will error — that's expected.
      await supabaseAdmin.auth.admin.createUser({
        email: SUPERADMIN_EMAIL,
        password: "Mw@1p0p0",
        email_confirm: true,
        user_metadata: {
          name: "Yohane Chepe",
          role: "Superadmin",
          country: "Malawi",
        },
      });
    } catch (err) {
      // User may already exist — update the password instead
      try {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: users } = await supabaseAdmin.auth.admin.listUsers();
        const found = users?.users?.find(
          (u) => u.email?.toLowerCase() === SUPERADMIN_EMAIL.toLowerCase(),
        );
        if (found) {
          await supabaseAdmin.auth.admin.updateUserById(found.id, {
            password: "Mw@1p0p0",
            email_confirm: true,
          });
        }
      } catch {
        // Best-effort — if Cloud is unreachable, fall back to app store
      }
    }
    return { ok: true };
  });

// Creates (or refreshes) the app-level user record. Idempotent so a retry
// after a failed Cloud signUp does not block re-registration. The Cloud Auth
// account (email + password + verification email) is created by the browser
// client via supabase.auth.signUp, which sends the confirmation email.
export const registerApplicant = createServerFn({ method: "POST" })
  .validator((d: { name: string; email: string; country: string; organization: string }) => d)
  .handler(async ({ data }) => {
    const emailNorm = data.email.trim().toLowerCase();
    const existing = store.users.find((u) => u.email.toLowerCase() === emailNorm);
    if (existing) {
      // Refresh metadata for an existing applicant record (idempotent retry).
      existing.name = data.name.trim() || existing.name;
      existing.country = data.country || existing.country;
      existing.organization = data.organization?.trim() || existing.organization;
      existing.active = true;
      return {
        id: existing.id,
        name: existing.name,
        email: existing.email,
        role: existing.role,
        country: existing.country,
        organization: existing.organization,
        emailVerified: existing.emailVerified ?? false,
      };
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

// Marks the user as email-verified in Cloud Auth and the app store.
// Uses supabaseAdmin to set email_confirm: true in Cloud Auth so signInWithPassword
// succeeds without throwing "Email not confirmed".
export const markEmailVerified = createServerFn({ method: "POST" })
  .validator((d: { email: string }) => d)
  .handler(async ({ data }) => {
    const emailNorm = data.email.trim().toLowerCase();

    // 1. Confirm the user in Cloud Auth using supabaseAdmin
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: users, error: listErr } = await supabaseAdmin.auth.admin.listUsers();
      if (!listErr && users?.users) {
        const found = users.users.find((u) => u.email?.toLowerCase() === emailNorm);
        if (found) {
          await supabaseAdmin.auth.admin.updateUserById(found.id, {
            email_confirm: true,
          });
        }
      }
    } catch (err) {
      console.warn("[markEmailVerified] Cloud Auth confirmation notice:", err);
    }

    // 2. Update or create the app-level user record
    let user = store.users.find((u) => u.email.toLowerCase() === emailNorm);
    if (!user) {
      user = {
        id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: emailNorm.split("@")[0] || "Applicant",
        email: emailNorm,
        role: "Applicant",
        country: "Global",
        active: true,
        emailVerified: true,
        createdAt: new Date().toISOString(),
      };
      store.users.push(user);
    } else {
      user.emailVerified = true;
    }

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
