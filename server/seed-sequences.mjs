/**
 * Seed default email and SMS nurture sequences.
 * Run once: node server/seed-sequences.mjs
 */
import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();

const conn = await mysql.createConnection(process.env.DATABASE_URL);

// 5 emails over 14 days
const emails = [
  {
    step: 1, delayDays: 0,
    subject: "Welcome to {name} — You're on the list! 💆",
    body: `Hi {firstName},

Thank you so much for stopping by and signing up at our event! We're so excited to connect with you.

At our mobile med spa, we bring luxury aesthetic treatments directly to you — from Botox and fillers to skin rejuvenation and more.

We'd love to learn more about your skincare goals. Hit reply and let us know what services you're most curious about!

Talk soon,
The MedSpa Team`,
  },
  {
    step: 2, delayDays: 3,
    subject: "Did you know we offer this? ✨",
    body: `Hi {firstName},

We wanted to share a little more about what we do — because we think you'll love it.

Our most popular services include:
• Botox & Dysport — smooth fine lines in minutes
• Dermal Fillers — restore volume and contour
• Microneedling — stimulate collagen for glowing skin
• Chemical Peels — reveal fresh, radiant skin
• IV Hydration — boost energy and wellness from the inside out

All treatments are performed by licensed, experienced providers in a clean, comfortable setting — wherever you are.

Which of these sounds most interesting to you? Just reply and we'll answer any questions!

Warmly,
The MedSpa Team`,
  },
  {
    step: 3, delayDays: 7,
    subject: "Here's what our clients are saying 🌟",
    body: `Hi {firstName},

We love sharing the results our clients experience — because nothing speaks louder than real transformations.

"I was nervous about Botox but the team made me feel so comfortable. The results were natural and exactly what I wanted!" — Sarah M.

"The mobile concept is genius. They came to our office event and everyone left glowing. 10/10 recommend." — Jennifer T.

"I've tried other med spas but this team is different. They actually listen and customize the treatment to you." — Maria L.

We'd love to add your story to our growing community. Ready to book your first appointment?

With care,
The MedSpa Team`,
  },
  {
    step: 4, delayDays: 10,
    subject: "A special offer just for you 🎁",
    body: `Hi {firstName},

Because you signed up at one of our events, we want to give you something special.

🎉 EXCLUSIVE OFFER: 15% off your first treatment when you book within the next 7 days.

This is our way of saying thank you for your interest — and we can't wait to meet you in person.

To redeem, simply reply to this email or call/text us to schedule. Mention "EVENT15" and we'll apply your discount.

This offer expires soon, so don't wait!

See you soon,
The MedSpa Team`,
  },
  {
    step: 5, delayDays: 14,
    subject: "Ready to book? Here's how easy it is 📅",
    body: `Hi {firstName},

We've loved staying in touch with you! We want to make booking your first appointment as easy as possible.

Here's all you need to do:
1. Reply to this email with your preferred date and time
2. Or text us directly at the number below
3. We'll confirm your appointment and send you everything you need to know

It's that simple. No complicated forms, no long wait times — just a friendly team ready to help you look and feel your best.

We hope to see you soon, {firstName}. You deserve to feel amazing!

With love,
The MedSpa Team

P.S. — Questions? Just reply to this email. We read every message personally.`,
  },
];

// 12 SMS over 21 days
const sms = [
  { step: 1, delayDays: 0, message: "Hi {firstName}! Thanks for signing up at our event today 🌸 This is [MedSpa Name]. We're so excited to connect! Reply anytime with questions about our services." },
  { step: 2, delayDays: 1, message: "Hey {firstName}! Did you get a chance to check your email? We sent over some info about our services. Would love to know which ones interest you most! 💆" },
  { step: 3, delayDays: 2, message: "Hi {firstName}! Quick question — have you ever tried Botox or fillers before? We work with first-timers all the time and love making the experience comfortable & natural-looking 😊" },
  { step: 4, delayDays: 3, message: "Hey {firstName}! We specialize in mobile med spa services — meaning we come to YOU. Events, offices, private parties. Pretty cool right? Any questions? Just text back!" },
  { step: 5, delayDays: 5, message: "Hi {firstName}! Just checking in 👋 We have some great availability this week if you'd like to schedule a consultation. No pressure — just want to make sure you have the info you need!" },
  { step: 6, delayDays: 7, message: "Hey {firstName}! We shared some client reviews in your email — would love for you to take a peek! Real results from real people. 🌟 Any questions about what to expect?" },
  { step: 7, delayDays: 9, message: "Hi {firstName}! Our most popular treatment right now is Botox — quick, effective, and the results last 3-4 months. Want to know more? Just reply YES and I'll send details!" },
  { step: 8, delayDays: 11, message: "Hey {firstName}! 🎁 We have a special offer for event sign-ups — 15% off your first treatment. Valid for the next few days only! Want to grab it before it expires?" },
  { step: 9, delayDays: 13, message: "Hi {firstName}! Last chance on that 15% discount 🙏 Just reply 'BOOK' and we'll get you scheduled right away. We'd love to have you as a client!" },
  { step: 10, delayDays: 15, message: "Hey {firstName}! No pressure at all — just want to make sure you have everything you need to make a decision. Any questions I can answer for you? I'm here to help! 😊" },
  { step: 11, delayDays: 18, message: "Hi {firstName}! We're running a special event next week — would love to have you join us! Great way to meet the team and see our work in person. Interested? Just reply!" },
  { step: 12, delayDays: 21, message: "Hey {firstName}! This is my last check-in — I don't want to overwhelm your inbox 😊 If you ever decide you're ready to book or just have questions, we're always here. Take care! 💆✨" },
];

// Insert emails
for (const e of emails) {
  await conn.execute(
    "INSERT INTO email_sequences (step, delayDays, subject, body, isActive) VALUES (?, ?, ?, ?, 1) ON DUPLICATE KEY UPDATE delayDays=VALUES(delayDays), subject=VALUES(subject), body=VALUES(body)",
    [e.step, e.delayDays, e.subject, e.body]
  );
}
console.log("✅ Email sequences seeded");

// Insert SMS
for (const s of sms) {
  await conn.execute(
    "INSERT INTO sms_sequences (step, delayDays, message, isActive) VALUES (?, ?, ?, 1) ON DUPLICATE KEY UPDATE delayDays=VALUES(delayDays), message=VALUES(message)",
    [s.step, s.delayDays, s.message]
  );
}
console.log("✅ SMS sequences seeded");

await conn.end();
console.log("🎉 All sequences seeded successfully!");
