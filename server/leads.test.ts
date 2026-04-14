import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the db module
vi.mock("./db", () => ({
  createLead: vi.fn().mockResolvedValue(42),
  scheduleNurtureForLead: vi.fn().mockResolvedValue(undefined),
  getLeads: vi.fn().mockResolvedValue({ leads: [], total: 0 }),
  getLeadById: vi.fn().mockResolvedValue(null),
  updateLeadStatus: vi.fn().mockResolvedValue(undefined),
  updateLeadTags: vi.fn().mockResolvedValue(undefined),
  updateLeadNotes: vi.fn().mockResolvedValue(undefined),
  updateLead: vi.fn().mockResolvedValue(undefined),
  deleteLead: vi.fn().mockResolvedValue(undefined),
  getAllLeadsForExport: vi.fn().mockResolvedValue([]),
  getEvents: vi.fn().mockResolvedValue([]),
  createEvent: vi.fn().mockResolvedValue(1),
  deleteEvent: vi.fn().mockResolvedValue(undefined),
  getEmailSequences: vi.fn().mockResolvedValue([]),
  getSmsSequences: vi.fn().mockResolvedValue([]),
  upsertEmailSequence: vi.fn().mockResolvedValue(undefined),
  upsertSmsSequence: vi.fn().mockResolvedValue(undefined),
  getLeadNurtureStatus: vi.fn().mockResolvedValue({ emails: [], sms: [] }),
  getDashboardStats: vi.fn().mockResolvedValue({ total: 0, byStatus: {}, byEvent: [], recentLeads: [] }),
}));

vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

function makePublicCtx(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function makeAdminCtx(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "admin-user",
      email: "admin@example.com",
      name: "Admin User",
      loginMethod: "manus",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("leads.create (public kiosk form)", () => {
  it("creates a lead and returns success with leadId", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    const result = await caller.leads.create({
      firstName: "Jane",
      lastName: "Smith",
      phone: "5550001234",
      email: "jane@example.com",
    });
    expect(result.success).toBe(true);
    expect(result.leadId).toBe(42);
  });

  it("rejects invalid email", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    await expect(
      caller.leads.create({
        firstName: "Jane",
        phone: "5550001234",
        email: "not-an-email",
      })
    ).rejects.toThrow();
  });

  it("rejects missing first name", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    await expect(
      caller.leads.create({
        firstName: "",
        phone: "5550001234",
        email: "jane@example.com",
      })
    ).rejects.toThrow();
  });
});

describe("leads.list (admin only)", () => {
  it("returns leads list for admin", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    const result = await caller.leads.list({});
    expect(result).toHaveProperty("leads");
    expect(result).toHaveProperty("total");
    expect(Array.isArray(result.leads)).toBe(true);
  });

  it("rejects unauthenticated access", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    await expect(caller.leads.list({})).rejects.toThrow();
  });
});

describe("leads.exportCsv (admin only)", () => {
  it("returns CSV string for admin", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    const result = await caller.leads.exportCsv();
    expect(typeof result).toBe("string");
    expect(result).toContain("ID");
    expect(result).toContain("First Name");
  });

  it("rejects unauthenticated access", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    await expect(caller.leads.exportCsv()).rejects.toThrow();
  });
});

describe("events.list (public)", () => {
  it("returns events list", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    const result = await caller.events.list();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("dashboard.stats (admin only)", () => {
  it("returns stats for admin", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    const result = await caller.dashboard.stats();
    expect(result).toHaveProperty("total");
    expect(result).toHaveProperty("byStatus");
  });

  it("rejects non-admin", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    await expect(caller.dashboard.stats()).rejects.toThrow();
  });
});
