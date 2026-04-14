# MedSpa Lead Hub — Project TODO

## Database & Infrastructure
- [x] leads table (name, phone, email, status, source, tags, notes, createdAt)
- [x] events table (name, date, location)
- [x] nurture_emails table (leadId, step, scheduledAt, sentAt, subject, body)
- [x] nurture_sms table (leadId, step, scheduledAt, sentAt, message)
- [x] email_sequences table (step, subject, body, delayDays)
- [x] sms_sequences table (step, message, delayDays)
- [x] DB migration applied via webdev_execute_sql

## Backend / tRPC Procedures
- [x] leads.create (public — for kiosk form)
- [x] leads.createManual (protected — admin manual entry)
- [x] leads.list (protected — with search, filter, pagination)
- [x] leads.get (protected — single lead detail)
- [x] leads.updateStatus (protected)
- [x] leads.updateTags (protected)
- [x] leads.addNote (protected)
- [x] leads.delete (protected)
- [x] leads.exportCsv (protected)
- [x] events.list / events.create / events.delete (protected)
- [x] nurture.getEmailSequence (protected)
- [x] nurture.getSmsSequence (protected)
- [x] nurture.updateEmailSequence (protected)
- [x] nurture.updateSmsSequence (protected)
- [x] nurture.getLeadNurtureStatus (protected)
- [x] nurture.triggerSequence (called on lead creation)

## Frontend Pages
- [x] /capture — Tablet/kiosk-ready event sign-up form (public)
- [x] /admin — Dashboard home with stats (protected)
- [x] /admin/leads — Lead list with search, filter, status, tags (protected)
- [x] /admin/leads/:id — Lead detail with timeline, notes, nurture status (protected)
- [x] /admin/events — Event management (protected)
- [x] /admin/nurture — Email & SMS sequence editor (protected)
- [x] /admin/settings — App settings (placeholder, coming soon)

## Features
- [x] Mobile-friendly event sign-up form (tablet/kiosk-ready)
- [x] Manual lead entry modal in admin
- [x] Lead status tracking (New → Nurturing → Booked → Client)
- [x] Lead source tracking (event-based)
- [x] Tag management on leads
- [x] Search and filter leads
- [x] CSV export of leads
- [x] Automated email nurture sequence (5 emails over 14 days)
- [x] Automated SMS nurture sequence (12 texts over 21 days)
- [x] Nurture sequence editor (admin can customize content)
- [x] Lead nurture status timeline per lead
- [x] Owner notification on new lead
- [x] Dashboard stats (total leads, by status, by source)

## Tests
- [x] leads.create procedure test
- [x] leads.list procedure test
- [x] nurture sequence trigger test
- [x] CSV export test
