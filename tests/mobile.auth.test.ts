import request from 'supertest';
import { app, login, auth, USERS, PASSWORD } from './helpers';

describe('Mobile auth', () => {
  it('logs in and returns access + refresh token + user', async () => {
    const r = await request(app).post('/api/mobile/auth/login').send({ email: USERS.customer1, password: PASSWORD });
    expect(r.status).toBe(200);
    expect(r.body.accessToken).toBeTruthy();
    expect(r.body.refreshToken).toBeTruthy();
    expect(r.body.user.role).toBe('CUSTOMER');
    expect(r.body.user.passwordHash).toBeUndefined();
  });
  it('treats email case-insensitively', async () => {
    const r = await request(app).post('/api/mobile/auth/login').send({ email: USERS.customer1.toUpperCase(), password: PASSWORD });
    expect(r.status).toBe(200);
  });
  it('wrong password and unknown email give the SAME 401 message', async () => {
    const a = await request(app).post('/api/mobile/auth/login').send({ email: USERS.customer1, password: 'wrong-pass' });
    const b = await request(app).post('/api/mobile/auth/login').send({ email: 'nobody@x.test', password: PASSWORD });
    expect(a.status).toBe(401);
    expect(b.status).toBe(401);
    expect(a.body.error.message).toBe('Invalid email or password');
    expect(b.body.error.message).toBe(a.body.error.message);
  });
  it('400 when email or password missing', async () => {
    const r = await request(app).post('/api/mobile/auth/login').send({ email: USERS.customer1 });
    expect(r.status).toBe(400);
  });
  it('refresh gives a new access token; after logout refresh is 401', async () => {
    const { token, refreshToken } = await login(USERS.customer2);
    const ok = await request(app).post('/api/mobile/auth/refresh').send({ refreshToken });
    expect(ok.status).toBe(200);
    expect(ok.body.accessToken).toBeTruthy();
    const out = await request(app).post('/api/mobile/auth/logout').set(auth(token)).send({ refreshToken });
    expect(out.status).toBe(200);
    const again = await request(app).post('/api/mobile/auth/refresh').send({ refreshToken });
    expect(again.status).toBe(401);
  });
  it('protected endpoint without token or with bad token is 401', async () => {
    expect((await request(app).get('/api/mobile/tickets')).status).toBe(401);
    expect((await request(app).get('/api/mobile/tickets').set(auth('garbage'))).status).toBe(401);
  });
});
