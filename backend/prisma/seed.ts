/**
 * HelpDesk Pro - fictional demo seed data (Backend 3).
 * Run: npx prisma db seed   (package.json -> "prisma": { "seed": "ts-node prisma/seed.ts" })
 * Needs: npm i bcryptjs && npm i -D @types/bcryptjs ts-node
 *
 * ASSUMES the Prisma model/enum names from the Delivery Plan (section 11).
 * Enums: Role { Customer Agent Admin }
 *        TicketStatus { Open InProgress WaitingForCustomer Resolved Closed }
 *        (Prisma enum values cannot contain spaces - map to "In Progress" etc. with @map)
 * Adjust names here if the final schema.prisma differs.
 * DEMO ONLY - all data is fictional.
 */
import { PrismaClient, Role, TicketStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
export const DEMO_PASSWORD = 'Demo@1234'; // demo only - also written in README

const hoursFromNow = (h: number) => new Date(Date.now() + h * 3600_000); // all times UTC

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // ---- Users: 1 admin, 2 agents, 3 customers (emails lowercase) ----
  const mk = (name: string, email: string, role: Role) =>
    prisma.user.upsert({
      where: { email },
      update: {},
      create: { name, email, passwordHash, role, active: true },
    });

  const admin = await mk('Ashan Perera', 'admin@helpdeskpro.test', Role.Admin);
  const agent1 = await mk('Nimali Fernando', 'agent1@helpdeskpro.test', Role.Agent);
  const agent2 = await mk('Kasun Silva', 'agent2@helpdeskpro.test', Role.Agent);
  const cust1 = await mk('Dilani Jayasuriya', 'customer1@helpdeskpro.test', Role.Customer);
  const cust2 = await mk('Ravi Kumar', 'customer2@helpdeskpro.test', Role.Customer);
  const cust3 = await mk('Fathima Rizna', 'customer3@helpdeskpro.test', Role.Customer);

  // ---- Priorities (SLA hours) ----
  const prio: Record<string, number> = {};
  for (const [name, responseHours, resolutionHours] of [
    ['Low', 24, 120],
    ['Medium', 8, 72],
    ['High', 4, 24],
    ['Urgent', 1, 8],
  ] as const) {
    const p = await prisma.priority.upsert({
      where: { name },
      update: {},
      create: { name, responseHours, resolutionHours },
    });
    prio[name] = p.id;
  }

  // ---- Categories ----
  const cat: Record<string, number> = {};
  for (const [name, defaultAgentId] of [
    ['Technical', agent1.id],
    ['Billing', agent2.id],
    ['Account', agent1.id],
    ['General', agent2.id],
  ] as const) {
    const c = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name, defaultAgentId, active: true },
    });
    cat[name] = c.id;
  }

  // ---- ~10 sample tickets in different statuses ----
  type T = {
    n: number; title: string; description: string; customer: number;
    category: string; priority: string; agent: number | null; status: TicketStatus;
  };
  const tickets: T[] = [
    { n: 1, title: 'Cannot log in to my account', description: 'I get "Invalid email or password" even after reset.', customer: cust1.id, category: 'Account', priority: 'High', agent: agent1.id, status: TicketStatus.InProgress },
    { n: 2, title: 'Invoice shows wrong amount', description: 'November invoice is charged twice.', customer: cust2.id, category: 'Billing', priority: 'High', agent: agent2.id, status: TicketStatus.WaitingForCustomer },
    { n: 3, title: 'App crashes when uploading image', description: 'Upload of a 3 MB photo closes the app.', customer: cust3.id, category: 'Technical', priority: 'Urgent', agent: agent1.id, status: TicketStatus.Open },
    { n: 4, title: 'How do I change my email address?', description: 'Need to update my contact email.', customer: cust1.id, category: 'General', priority: 'Low', agent: null, status: TicketStatus.Open },
    { n: 5, title: 'Password reset email not received', description: 'Waited 30 minutes, nothing in inbox.', customer: cust2.id, category: 'Account', priority: 'Medium', agent: null, status: TicketStatus.Open },
    { n: 6, title: 'Dashboard is slow to load', description: 'Takes more than 10 seconds each morning.', customer: cust3.id, category: 'Technical', priority: 'Medium', agent: agent1.id, status: TicketStatus.InProgress },
    { n: 7, title: 'Request for billing statement', description: 'Please send the last 3 months statement.', customer: cust1.id, category: 'Billing', priority: 'Low', agent: agent2.id, status: TicketStatus.Resolved },
    { n: 8, title: 'Update company name on profile', description: 'Our company name changed.', customer: cust2.id, category: 'Account', priority: 'Low', agent: agent1.id, status: TicketStatus.Closed },
    { n: 9, title: 'Feature question: ticket export', description: 'Can I export my tickets to Excel?', customer: cust3.id, category: 'General', priority: 'Low', agent: agent2.id, status: TicketStatus.Closed },
    { n: 10, title: 'Notification not showing on phone', description: 'No alert when an agent replies.', customer: cust1.id, category: 'Technical', priority: 'High', agent: null, status: TicketStatus.Open },
  ];

  for (const t of tickets) {
    const ticketNumber = `TKT-${String(t.n).padStart(4, '0')}`;
    const done = t.status === TicketStatus.Resolved || t.status === TicketStatus.Closed;
    const ticket = await prisma.ticket.upsert({
      where: { ticketNumber },
      update: {},
      create: {
        ticketNumber, title: t.title, description: t.description,
        customerId: t.customer, categoryId: cat[t.category], priorityId: prio[t.priority],
        assignedAgentId: t.agent, status: t.status,
        dueAt: hoursFromNow(t.n % 3 === 0 ? -5 : 48), // a few overdue for dashboard/SLA demo
        resolvedAt: done ? hoursFromNow(-6) : null,
        closedAt: t.status === TicketStatus.Closed ? hoursFromNow(-2) : null,
      },
    });

    // Replies + history only on first seed run
    if ((await prisma.ticketReply.count({ where: { ticketId: ticket.id } })) > 0) continue;
    if (t.agent) {
      await prisma.ticketReply.create({ data: { ticketId: ticket.id, authorId: t.agent, message: 'Hello, we are looking into this for you.', isInternal: false } });
      await prisma.ticketReply.create({ data: { ticketId: ticket.id, authorId: t.agent, message: 'Internal: checked logs, needs follow-up.', isInternal: true } });
      await prisma.ticketHistory.create({ data: { ticketId: ticket.id, changedById: admin.id, field: 'assignedAgentId', oldValue: null, newValue: String(t.agent) } });
      await prisma.notification.create({ data: { userId: t.customer, ticketId: ticket.id, message: `Your ticket ${ticketNumber} has a new reply`, isRead: false } });
    }
  }

  // ---- Reply templates ----
  if ((await prisma.replyTemplate.count()) === 0) {
    await prisma.replyTemplate.createMany({
      data: [
        { title: 'Greeting', body: 'Hello, thank you for contacting HelpDesk Pro. We are looking into your request.', createdById: admin.id },
        { title: 'Need more info', body: 'Could you please share more details or a screenshot so we can help faster?' , createdById: admin.id },
        { title: 'Resolved', body: 'We have resolved this issue. Please reply within 3 days if you still need help.', createdById: admin.id },
      ],
    });
  }

  console.log('Seed complete. Demo password for all users:', DEMO_PASSWORD);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
