import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  bigint,
  boolean,
  json,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Events — used for lead source tracking
export const events = mysqlTable("events", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  location: varchar("location", { length: 255 }),
  eventDate: timestamp("eventDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Event = typeof events.$inferSelect;
export type InsertEvent = typeof events.$inferInsert;

// Leads — core table
export const leads = mysqlTable("leads", {
  id: int("id").autoincrement().primaryKey(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }),
  phone: varchar("phone", { length: 30 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  status: mysqlEnum("status", ["new", "nurturing", "booked", "client", "lost"])
    .default("new")
    .notNull(),
  eventId: int("eventId"),
  tags: json("tags").$type<string[]>().default([]),
  notes: text("notes"),
  serviceInterest: varchar("serviceInterest", { length: 255 }),
  nurtureStartedAt: timestamp("nurtureStartedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Lead = typeof leads.$inferSelect;
export type InsertLead = typeof leads.$inferInsert;

// Email nurture sequence templates (5 emails over 14 days)
export const emailSequences = mysqlTable("email_sequences", {
  id: int("id").autoincrement().primaryKey(),
  step: int("step").notNull(), // 1-5
  delayDays: int("delayDays").notNull(), // days after sign-up
  subject: varchar("subject", { length: 255 }).notNull(),
  body: text("body").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EmailSequence = typeof emailSequences.$inferSelect;

// SMS nurture sequence templates (12 messages over 21 days)
export const smsSequences = mysqlTable("sms_sequences", {
  id: int("id").autoincrement().primaryKey(),
  step: int("step").notNull(), // 1-12
  delayDays: int("delayDays").notNull(),
  message: text("message").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SmsSequence = typeof smsSequences.$inferSelect;

// Scheduled email messages per lead
export const leadEmails = mysqlTable("lead_emails", {
  id: int("id").autoincrement().primaryKey(),
  leadId: int("leadId").notNull(),
  step: int("step").notNull(),
  subject: varchar("subject", { length: 255 }).notNull(),
  body: text("body").notNull(),
  scheduledAt: bigint("scheduledAt", { mode: "number" }).notNull(), // UTC ms
  sentAt: bigint("sentAt", { mode: "number" }), // null = pending
  status: mysqlEnum("status", ["pending", "sent", "failed"]).default("pending").notNull(),
});

export type LeadEmail = typeof leadEmails.$inferSelect;

// Scheduled SMS messages per lead
export const leadSms = mysqlTable("lead_sms", {
  id: int("id").autoincrement().primaryKey(),
  leadId: int("leadId").notNull(),
  step: int("step").notNull(),
  message: text("message").notNull(),
  scheduledAt: bigint("scheduledAt", { mode: "number" }).notNull(),
  sentAt: bigint("sentAt", { mode: "number" }),
  status: mysqlEnum("status", ["pending", "sent", "failed"]).default("pending").notNull(),
});

export type LeadSms = typeof leadSms.$inferSelect;
