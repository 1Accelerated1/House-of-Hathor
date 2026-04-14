import { and, desc, eq, like, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  EmailSequence,
  InsertUser,
  Lead,
  SmsSequence,
  emailSequences,
  events,
  leadEmails,
  leadSms,
  leads,
  smsSequences,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ───────────────────────────────────────────────────────────────────

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;
  type TextField = (typeof textFields)[number];
  const assignNullable = (field: TextField) => {
    const value = user[field];
    if (value === undefined) return;
    const normalized = value ?? null;
    values[field] = normalized;
    updateSet[field] = normalized;
  };
  textFields.forEach(assignNullable);
  if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
  if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
  else if (user.openId === ENV.ownerOpenId) { values.role = "admin"; updateSet.role = "admin"; }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ─── Events ──────────────────────────────────────────────────────────────────

export async function getEvents() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(events).orderBy(desc(events.createdAt));
}

export async function createEvent(data: { name: string; location?: string; eventDate?: Date }) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(events).values(data);
  return result[0].insertId;
}

export async function deleteEvent(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(events).where(eq(events.id, id));
}

// ─── Leads ───────────────────────────────────────────────────────────────────

export async function createLead(data: {
  firstName: string;
  lastName?: string;
  phone: string;
  email: string;
  eventId?: number;
  serviceInterest?: string;
  notes?: string;
  tags?: string[];
}) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(leads).values({
    firstName: data.firstName,
    lastName: data.lastName,
    phone: data.phone,
    email: data.email,
    eventId: data.eventId,
    serviceInterest: data.serviceInterest,
    notes: data.notes,
    tags: data.tags ?? [],
    status: "new",
  });
  return result[0].insertId as number;
}

export async function getLeads(opts: {
  search?: string;
  status?: string;
  eventId?: number;
  tag?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return { leads: [], total: 0 };

  const conditions = [];
  if (opts.search) {
    const s = `%${opts.search}%`;
    conditions.push(
      or(
        like(leads.firstName, s),
        like(leads.lastName, s),
        like(leads.email, s),
        like(leads.phone, s)
      )
    );
  }
  if (opts.status) conditions.push(eq(leads.status, opts.status as Lead["status"]));
  if (opts.eventId) conditions.push(eq(leads.eventId, opts.eventId));

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const limit = opts.limit ?? 50;
  const offset = opts.offset ?? 0;

  const [rows, countResult] = await Promise.all([
    db.select().from(leads).where(where).orderBy(desc(leads.createdAt)).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(leads).where(where),
  ]);

  return { leads: rows, total: Number(countResult[0]?.count ?? 0) };
}

export async function getLeadById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
  return result[0];
}

export async function updateLeadStatus(id: number, status: Lead["status"]) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(leads).set({ status }).where(eq(leads.id, id));
}

export async function updateLeadTags(id: number, tags: string[]) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(leads).set({ tags }).where(eq(leads.id, id));
}

export async function updateLeadNotes(id: number, notes: string) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(leads).set({ notes }).where(eq(leads.id, id));
}

export async function updateLead(id: number, data: Partial<{
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  serviceInterest: string;
  notes: string;
  tags: string[];
  status: Lead["status"];
  eventId: number;
}>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(leads).set(data).where(eq(leads.id, id));
}

export async function deleteLead(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(leadEmails).where(eq(leadEmails.leadId, id));
  await db.delete(leadSms).where(eq(leadSms.leadId, id));
  await db.delete(leads).where(eq(leads.id, id));
}

export async function getAllLeadsForExport() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(leads).orderBy(desc(leads.createdAt));
}

// ─── Nurture Sequences ────────────────────────────────────────────────────────

export async function getEmailSequences(): Promise<EmailSequence[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(emailSequences).orderBy(emailSequences.step);
}

export async function getSmsSequences(): Promise<SmsSequence[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(smsSequences).orderBy(smsSequences.step);
}

export async function upsertEmailSequence(data: {
  step: number;
  delayDays: number;
  subject: string;
  body: string;
  isActive: boolean;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db
    .insert(emailSequences)
    .values(data)
    .onDuplicateKeyUpdate({ set: { delayDays: data.delayDays, subject: data.subject, body: data.body, isActive: data.isActive } });
}

export async function upsertSmsSequence(data: {
  step: number;
  delayDays: number;
  message: string;
  isActive: boolean;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db
    .insert(smsSequences)
    .values(data)
    .onDuplicateKeyUpdate({ set: { delayDays: data.delayDays, message: data.message, isActive: data.isActive } });
}

export async function scheduleNurtureForLead(leadId: number, lead: { firstName: string; lastName?: string | null }) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");

  const now = Date.now();
  const name = [lead.firstName, lead.lastName].filter(Boolean).join(" ");

  const [emailSeqs, smsSeqs] = await Promise.all([getEmailSequences(), getSmsSequences()]);

  // Schedule emails
  if (emailSeqs.length > 0) {
    const emailRows = emailSeqs
      .filter((s) => s.isActive)
      .map((s) => ({
        leadId,
        step: s.step,
        subject: s.subject.replace(/\{name\}/g, lead.firstName),
        body: s.body.replace(/\{name\}/g, name).replace(/\{firstName\}/g, lead.firstName),
        scheduledAt: now + s.delayDays * 24 * 60 * 60 * 1000,
        status: "pending" as const,
      }));
    if (emailRows.length > 0) await db.insert(leadEmails).values(emailRows);
  }

  // Schedule SMS
  if (smsSeqs.length > 0) {
    const smsRows = smsSeqs
      .filter((s) => s.isActive)
      .map((s) => ({
        leadId,
        step: s.step,
        message: s.message.replace(/\{name\}/g, lead.firstName).replace(/\{firstName\}/g, lead.firstName),
        scheduledAt: now + s.delayDays * 24 * 60 * 60 * 1000,
        status: "pending" as const,
      }));
    if (smsRows.length > 0) await db.insert(leadSms).values(smsRows);
  }

  // Mark lead as nurturing
  await db.update(leads).set({ status: "nurturing", nurtureStartedAt: new Date() }).where(eq(leads.id, leadId));
}

export async function getLeadNurtureStatus(leadId: number) {
  const db = await getDb();
  if (!db) return { emails: [], sms: [] };
  const [emails, sms] = await Promise.all([
    db.select().from(leadEmails).where(eq(leadEmails.leadId, leadId)).orderBy(leadEmails.step),
    db.select().from(leadSms).where(eq(leadSms.leadId, leadId)).orderBy(leadSms.step),
  ]);
  return { emails, sms };
}

export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return { total: 0, byStatus: {}, byEvent: [], recentLeads: [] };

  const [totalResult, statusResult, eventResult, recentResult] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(leads),
    db.select({ status: leads.status, count: sql<number>`count(*)` }).from(leads).groupBy(leads.status),
    db
      .select({ eventId: leads.eventId, eventName: events.name, count: sql<number>`count(*)` })
      .from(leads)
      .leftJoin(events, eq(leads.eventId, events.id))
      .groupBy(leads.eventId, events.name)
      .orderBy(desc(sql`count(*)`))
      .limit(5),
    db.select().from(leads).orderBy(desc(leads.createdAt)).limit(5),
  ]);

  const byStatus: Record<string, number> = {};
  for (const row of statusResult) {
    byStatus[row.status] = Number(row.count);
  }

  return {
    total: Number(totalResult[0]?.count ?? 0),
    byStatus,
    byEvent: eventResult.map((r) => ({ eventName: r.eventName ?? "No Event", count: Number(r.count) })),
    recentLeads: recentResult,
  };
}
