import request from 'supertest';
import { app, login, auth, USERS, ids, newTicket } from './helpers';

describe('Mobile tickets', () => {
  it('customer creates a ticket: 201 with ticket number', async () => {
    const { token } = await login(USERS.customer1);
    const t = await newTicket(token);
    expect(t.ticketNumber).toMatch(/^TKT-\d{4,}$/);
  });
  it('validation: short title, bad category, missing description -> 400', async () => {
    const { token } = await login(USERS.customer1);
    const { technical, medium } = await ids(token);
    const post = (b: object) => request(app).post('/api/mobile/tickets').set(auth(token)).send(b);
    expect((await post({ title: 'Hi', description: 'x', categoryId: technical, priorityId: medium })).status).toBe(400);
    expect((await post({ title: 'Valid title here', description: 'x', categoryId: 99999, priorityId: medium })).status).toBe(400);
    expect((await post({ title: 'Valid title here', description: '', categoryId: technical, priorityId: medium })).status).toBe(400);
  });
  it('list is paginated and pageSize is capped at 50', async () => {
    const { token } = await login(USERS.customer1);
    const r = await request(app).get('/api/mobile/tickets?page=1&pageSize=1000').set(auth(token));
    expect(r.status).toBe(200);
    expect(r.body.pageSize).toBe(50);
    expect(Array.isArray(r.body.items)).toBe(true);
    expect(r.body.items[0].passwordHash).toBeUndefined();
  });
  it('invalid status filter -> 400', async () => {
    const { token } = await login(USERS.customer1);
    expect((await request(app).get('/api/mobile/tickets?status=Nonsense').set(auth(token))).status).toBe(400);
  });
  it('customer cannot open another customer\'s ticket (403); unknown id is 404', async () => {
    const c1 = await login(USERS.customer1);
    const c2 = await login(USERS.customer2);
    const t = await newTicket(c1.token);
    expect((await request(app).get(`/api/mobile/tickets/${t.id}`).set(auth(c2.token))).status).toBe(403);
    expect((await request(app).get('/api/mobile/tickets/99999999').set(auth(c1.token))).status).toBe(404);
  });
  it('customer list contains only own tickets', async () => {
    const c2 = await login(USERS.customer2);
    const list = (await request(app).get('/api/mobile/tickets?pageSize=50').set(auth(c2.token))).body.items as { id: number }[];
    for (const t of list.slice(0, 10)) {
      const d = await request(app).get(`/api/mobile/tickets/${t.id}`).set(auth(c2.token));
      expect(d.status).toBe(200);
      expect(d.body.customer.id).toBe(c2.user.id);
    }
  });
});
