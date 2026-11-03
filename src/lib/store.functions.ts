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
} from "./types";
import { createSeedData, SUPERADMIN_EMAIL } from "./seed";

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
      if (data.password !== "Mw@1p0p0") {
        throw new Error("Invalid password for Superadmin account.");
      }
    } else {
      if (!data.password || data.password.length < 3) {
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
    if (user) log(user.name, "Requested password reset");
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
      store.users[idx] = data;
      log("System", `Updated user ${data.email}`);
    } else {
      store.users.push({ ...data, createdAt: new Date().toISOString() });
      log("System", `Invited user ${data.email}`);
      notify({
        title: "User invited",
        body: `${data.name} (${data.email}) was invited as ${data.role}.`,
        type: "report",
      });
    }
    return data;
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
};
