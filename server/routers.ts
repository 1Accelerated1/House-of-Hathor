import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  createEvent,
  createLead,
  deleteLead,
  deleteEvent,
  getAllLeadsForExport,
  getDashboardStats,
  getEmailSequences,
  getEvents,
  getLeadById,
  getLeadNurtureStatus,
  getLeads,
  getSmsSequences,
  scheduleNurtureForLead,
  updateLead,
  updateLeadNotes,
  updateLeadStatus,
  updateLeadTags,
  upsertEmailSequence,
  upsertSmsSequence,
} from "./db";
import { notifyOwner } from "./_core/notification";

// Admin-only guard
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── Events ────────────────────────────────────────────────────────────────
  events: router({
    list: publicProcedure.query(() => getEvents()),
    create: adminProcedure
      .input(z.object({ name: z.string().min(1), location: z.string().optional(), eventDate: z.date().optional() }))
      .mutation(({ input }) => createEvent(input)),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(({ input }) => deleteEvent(input.id)),
  }),

  // ─── Leads ─────────────────────────────────────────────────────────────────
  leads: router({
    // Public: kiosk sign-up form
    create: publicProcedure
      .input(
        z.object({
          firstName: z.string().min(1),
          lastName: z.string().optional(),
          phone: z.string().min(7),
          email: z.string().email(),
          eventId: z.number().optional(),
          serviceInterest: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const leadId = await createLead(input);
        // Schedule nurture sequence
        await scheduleNurtureForLead(leadId, { firstName: input.firstName, lastName: input.lastName });
        // Notify owner
        await notifyOwner({
          title: "New Lead Captured!",
          content: `${input.firstName} ${input.lastName ?? ""} signed up at an event. Email: ${input.email} | Phone: ${input.phone}`,
        });
        return { success: true, leadId };
      }),

    // Protected: manual entry from admin
    createManual: adminProcedure
      .input(
        z.object({
          firstName: z.string().min(1),
          lastName: z.string().optional(),
          phone: z.string().min(7),
          email: z.string().email(),
          eventId: z.number().optional(),
          serviceInterest: z.string().optional(),
          notes: z.string().optional(),
          tags: z.array(z.string()).optional(),
          skipNurture: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { skipNurture, ...leadData } = input;
        const leadId = await createLead(leadData);
        if (!skipNurture) {
          await scheduleNurtureForLead(leadId, { firstName: input.firstName, lastName: input.lastName });
        }
        return { success: true, leadId };
      }),

    list: adminProcedure
      .input(
        z.object({
          search: z.string().optional(),
          status: z.string().optional(),
          eventId: z.number().optional(),
          tag: z.string().optional(),
          limit: z.number().optional(),
          offset: z.number().optional(),
        })
      )
      .query(({ input }) => getLeads(input)),

    get: adminProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const lead = await getLeadById(input.id);
      if (!lead) throw new TRPCError({ code: "NOT_FOUND" });
      return lead;
    }),

    updateStatus: adminProcedure
      .input(z.object({ id: z.number(), status: z.enum(["new", "nurturing", "booked", "client", "lost"]) }))
      .mutation(({ input }) => updateLeadStatus(input.id, input.status)),

    updateTags: adminProcedure
      .input(z.object({ id: z.number(), tags: z.array(z.string()) }))
      .mutation(({ input }) => updateLeadTags(input.id, input.tags)),

    updateNotes: adminProcedure
      .input(z.object({ id: z.number(), notes: z.string() }))
      .mutation(({ input }) => updateLeadNotes(input.id, input.notes)),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          firstName: z.string().optional(),
          lastName: z.string().optional(),
          phone: z.string().optional(),
          email: z.string().email().optional(),
          serviceInterest: z.string().optional(),
          notes: z.string().optional(),
          tags: z.array(z.string()).optional(),
          status: z.enum(["new", "nurturing", "booked", "client", "lost"]).optional(),
          eventId: z.number().optional(),
        })
      )
      .mutation(({ input }) => {
        const { id, ...data } = input;
        return updateLead(id, data);
      }),

    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(({ input }) => deleteLead(input.id)),

    exportCsv: adminProcedure.query(async () => {
      const rows = await getAllLeadsForExport();
      const header = ["ID", "First Name", "Last Name", "Phone", "Email", "Status", "Service Interest", "Tags", "Notes", "Created At"];
      const lines = rows.map((r) =>
        [
          r.id,
          r.firstName,
          r.lastName ?? "",
          r.phone,
          r.email,
          r.status,
          r.serviceInterest ?? "",
          (r.tags as string[]).join("; "),
          (r.notes ?? "").replace(/\n/g, " "),
          new Date(r.createdAt).toISOString(),
        ]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(",")
      );
      return [header.join(","), ...lines].join("\n");
    }),
  }),

  // ─── Nurture ───────────────────────────────────────────────────────────────
  nurture: router({
    getEmailSequences: adminProcedure.query(() => getEmailSequences()),
    getSmsSequences: adminProcedure.query(() => getSmsSequences()),

    upsertEmailSequence: adminProcedure
      .input(
        z.object({
          step: z.number(),
          delayDays: z.number(),
          subject: z.string().min(1),
          body: z.string().min(1),
          isActive: z.boolean(),
        })
      )
      .mutation(({ input }) => upsertEmailSequence(input)),

    upsertSmsSequence: adminProcedure
      .input(
        z.object({
          step: z.number(),
          delayDays: z.number(),
          message: z.string().min(1),
          isActive: z.boolean(),
        })
      )
      .mutation(({ input }) => upsertSmsSequence(input)),

    getLeadNurtureStatus: adminProcedure
      .input(z.object({ leadId: z.number() }))
      .query(({ input }) => getLeadNurtureStatus(input.leadId)),

    triggerSequence: adminProcedure
      .input(z.object({ leadId: z.number() }))
      .mutation(async ({ input }) => {
        const lead = await getLeadById(input.leadId);
        if (!lead) throw new TRPCError({ code: "NOT_FOUND" });
        await scheduleNurtureForLead(input.leadId, { firstName: lead.firstName, lastName: lead.lastName });
        return { success: true };
      }),
  }),

  // ─── Dashboard ─────────────────────────────────────────────────────────────
  dashboard: router({
    stats: adminProcedure.query(() => getDashboardStats()),
  }),
});

export type AppRouter = typeof appRouter;
