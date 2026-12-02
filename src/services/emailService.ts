// Email to a TEST inbox only (MailHog / Mailtrap / Ethereal). Never configure a real SMTP server.
// If SMTP_HOST is not set, emails are just logged to the console (safe default).
import nodemailer from 'nodemailer';
import { prisma } from '../config/prisma';

export type Mail = { userId: number; subject: string; text: string };

const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 1025),
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    })
  : null;

/** Call AFTER the DB transaction has committed. Never throws: a mail failure must not break the API. */
export async function flushEmails(outbox: Mail[]) {
  for (const m of outbox) {
    try {
      const user = await prisma.user.findUnique({ where: { id: m.userId }, select: { email: true, active: true } });
      if (!user || !user.active) continue;
      if (!transporter) {
        console.log(`[email:console] to=${user.email} subject="${m.subject}"`);
        continue;
      }
      await transporter.sendMail({
        from: process.env.MAIL_FROM ?? 'HelpDesk Pro <noreply@helpdeskpro.test>',
        to: user.email,
        subject: m.subject,
        text: m.text,
      });
    } catch (e) {
      console.error('[email] failed:', (e as Error).message);
    }
  }
}

/** Fire-and-forget helper: call after the transaction has committed. Never throws, never blocks the response. */
export function emailUser(userId: number | null | undefined, subject: string, text: string) {
  if (!userId) return;
  void flushEmails([{ userId, subject: `HelpDesk Pro: ${subject}`, text }]);
}
