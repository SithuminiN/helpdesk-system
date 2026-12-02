import request from 'supertest';
import { app, login, auth, USERS, newTicket } from './helpers';

const reply = (token: string, id: number, body: object) =>
  request(app).post(`/api/mobile/tickets/${id}/replies`).set(auth(token)).send(body);
const status = (token: string, id: number, s: string) =>
  request(app).patch(`/api/mobile/tickets/${id}/status`).set(auth(token)).send({ status: s });

describe('Mobile replies and status', () => {
  it('empty message -> 400; customer internal note -> 403', async () => {
    const c = await login(USERS.customer1);
    const t = await newTicket(c.token);
    expect((await reply(c.token, t.id, { message: '  ' })).status).toBe(400);
    expect((await reply(c.token, t.id, { message: 'secret', isInternal: true })).status).toBe(403);
  });
  it('internal notes are hidden from the customer but visible to the agent', async () => {
    const c = await login(USERS.customer1);
    const a = await login(USERS.agent1); // Technical default agent
    const t = await newTicket(c.token);
    expect((await reply(a.token, t.id, { message: 'INTERNAL-ONLY-TEXT', isInternal: true })).status).toBe(201);
    expect((await reply(a.token, t.id, { message: 'Hello customer' })).status).toBe(201);
    const custView = await request(app).get(`/api/mobile/tickets/${t.id}`).set(auth(c.token));
    expect(JSON.stringify(custView.body)).not.toContain('INTERNAL-ONLY-TEXT');
    expect(custView.body.replies.length).toBe(1);
    const agentView = await request(app).get(`/api/mobile/tickets/${t.id}`).set(auth(a.token));
    expect(JSON.stringify(agentView.body)).toContain('INTERNAL-ONLY-TEXT');
  });
  it('customer cannot change status (403)', async () => {
    const c = await login(USERS.customer1);
    const t = await newTicket(c.token);
    expect((await status(c.token, t.id, 'RESOLVED')).status).toBe(403);
  });
  it('invalid transition Open -> Closed is 400', async () => {
    const c = await login(USERS.customer1);
    const a = await login(USERS.agent1);
    const t = await newTicket(c.token);
    expect((await status(a.token, t.id, 'CLOSED')).status).toBe(400);
    expect((await status(a.token, t.id, 'NotAStatus')).status).toBe(400);
  });
  it('another agent cannot change status of a ticket not assigned to them (403)', async () => {
    const c = await login(USERS.customer1);
    const other = await login(USERS.agent2);
    const t = await newTicket(c.token);
    expect((await status(other.token, t.id, 'IN_PROGRESS')).status).toBe(403);
  });
  it('customer reply on Waiting for Customer moves ticket back to In Progress', async () => {
    const c = await login(USERS.customer1);
    const a = await login(USERS.agent1);
    const t = await newTicket(c.token);
    expect((await status(a.token, t.id, 'WAITING_FOR_CUSTOMER')).status).toBe(200);
    expect((await reply(c.token, t.id, { message: 'Here is the info' })).status).toBe(201);
    const d = await request(app).get(`/api/mobile/tickets/${t.id}`).set(auth(c.token));
    expect(d.body.status).toBe('IN_PROGRESS');
  });
  it('closed ticket cannot receive replies (400)', async () => {
    const c = await login(USERS.customer1);
    const a = await login(USERS.agent1);
    const t = await newTicket(c.token);
    expect((await status(a.token, t.id, 'RESOLVED')).status).toBe(200);
    expect((await status(a.token, t.id, 'CLOSED')).status).toBe(200);
    expect((await reply(c.token, t.id, { message: 'late reply' })).status).toBe(400);
  });
});
