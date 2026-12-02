// Integration tests: run against a SEEDED TEST database (npx prisma db seed). Never the real data.
import express from 'express';
import request from 'supertest';
import mobileRoutes from '../src/routes/mobile';
import { errorHandler } from '../src/middleware/errorHandler';

export const app = express();
app.use(express.json());
app.use('/api/mobile', mobileRoutes);
app.use(errorHandler);

export const PASSWORD = 'Demo@1234';
export const USERS = {
  customer1: 'customer1@helpdeskpro.test',
  customer2: 'customer2@helpdeskpro.test',
  agent1: 'agent1@helpdeskpro.test',
  agent2: 'agent2@helpdeskpro.test',
  admin: 'admin@helpdeskpro.test',
};

export async function login(email: string) {
  const r = await request(app).post('/api/mobile/auth/login').send({ email, password: PASSWORD });
  if (r.status !== 200) throw new Error(`login failed for ${email}: ${r.status}`);
  return { token: r.body.accessToken as string, refreshToken: r.body.refreshToken as string, user: r.body.user };
}
export const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

export async function ids(token: string) {
  const cats = (await request(app).get('/api/mobile/categories').set(auth(token))).body as { id: number; name: string }[];
  const prios = (await request(app).get('/api/mobile/priorities').set(auth(token))).body as { id: number; name: string }[];
  return {
    technical: cats.find((c) => c.name === 'Technical')!.id, // default agent = agent1 in seed
    medium: prios.find((p) => p.name === 'Medium')!.id,
  };
}

/** Customer creates a Technical ticket (auto-assigned to agent1). */
export async function newTicket(customerToken: string, title = 'Test ticket from Jest') {
  const { technical, medium } = await ids(customerToken);
  const r = await request(app).post('/api/mobile/tickets').set(auth(customerToken))
    .send({ title, description: 'Created by automated test', categoryId: technical, priorityId: medium });
  if (r.status !== 201) throw new Error(`create ticket failed: ${r.status}`);
  return r.body as { id: number; ticketNumber: string };
}
