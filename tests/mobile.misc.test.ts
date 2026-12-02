import request from 'supertest';
import { app, login, auth, USERS, newTicket } from './helpers';

describe('Mobile notifications, device token, profile, upload', () => {
  it('agent reply creates a notification for the customer; unreadCount is returned; read works', async () => {
    const c = await login(USERS.customer1);
    const a = await login(USERS.agent1);
    const t = await newTicket(c.token);
    await request(app).post(`/api/mobile/tickets/${t.id}/replies`).set(auth(a.token)).send({ message: 'On it' });
    const list = await request(app).get('/api/mobile/notifications').set(auth(c.token));
    expect(list.status).toBe(200);
    expect(list.body.unreadCount).toBeGreaterThan(0);
    const first = list.body.items[0];
    const read = await request(app).patch(`/api/mobile/notifications/${first.id}/read`).set(auth(c.token));
    expect(read.status).toBe(200);
    expect(read.body.isRead).toBe(true);
    // another user cannot mark it
    const other = await login(USERS.customer2);
    expect((await request(app).patch(`/api/mobile/notifications/${first.id}/read`).set(auth(other.token))).status).toBe(404);
  });
  it('device token: valid 200, bad platform 400, missing token 400', async () => {
    const { token } = await login(USERS.customer1);
    const post = (b: object) => request(app).post('/api/mobile/device-token').set(auth(token)).send(b);
    expect((await post({ token: 'jest-token-1', platform: 'android' })).status).toBe(200);
    expect((await post({ token: 'jest-token-1', platform: 'windows' })).status).toBe(400);
    expect((await post({ platform: 'ios' })).status).toBe(400);
  });
  it('profile: get works; name update works; role cannot be changed', async () => {
    const { token } = await login('customer3@helpdeskpro.test');
    const me = await request(app).get('/api/mobile/profile').set(auth(token));
    expect(me.status).toBe(200);
    const up = await request(app).patch('/api/mobile/profile').set(auth(token)).send({ name: me.body.name, role: 'ADMIN' });
    expect(up.status).toBe(200);
    expect(up.body.role).toBe('CUSTOMER');
    expect((await request(app).patch('/api/mobile/profile').set(auth(token)).send({ name: 'x' })).status).toBe(400);
  });
  it('upload: png OK (201), >5MB -> 400, wrong type -> 400', async () => {
    const c = await login(USERS.customer1);
    const t = await newTicket(c.token);
    const url = `/api/mobile/tickets/${t.id}/attachments`;
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
    expect((await request(app).post(url).set(auth(c.token)).attach('file', png, { filename: 'a.png', contentType: 'image/png' })).status).toBe(201);
    const big = Buffer.alloc(6 * 1024 * 1024, 1);
    const tooBig = await request(app).post(url).set(auth(c.token)).attach('file', big, { filename: 'big.png', contentType: 'image/png' });
    expect(tooBig.status).toBe(400);
    expect(tooBig.body.error.code).toBe('FILE_TOO_LARGE');
    const txt = await request(app).post(url).set(auth(c.token)).attach('file', Buffer.from('hello'), { filename: 'a.txt', contentType: 'text/plain' });
    expect(txt.status).toBe(400);
  });
});
