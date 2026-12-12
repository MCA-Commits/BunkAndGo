import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../../../app.js';
import { resetStoreForTest } from '../../../data/store.js';

describe('Auth & Admin Place Manager API integration', () => {
  let server;
  let baseUrl;
  let tempDbPath;

  before(async () => {
    tempDbPath = path.join(os.tmpdir(), `bunkandgo-test-${Date.now()}.json`);
    process.env.BUNKANDGO_DB_PATH = tempDbPath;
    process.env.JWT_SECRET = 'test-jwt-secret';
    resetStoreForTest();

    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (tempDbPath && fs.existsSync(tempDbPath)) {
      fs.unlinkSync(tempDbPath);
    }
  });

  it('registers a student with college_name verification and returns JWT', async () => {
    const res = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Priya Nair',
        email: 'priya@srm.edu',
        password: 'Password123',
        collegeName: 'SRM Institute',
      }),
    });

    assert.equal(res.status, 201);
    const body = await res.json();
    assert.ok(body.token);
    assert.equal(body.user.email, 'priya@srm.edu');
    assert.equal(body.user.collegeName, 'SRM Institute');
    assert.equal(body.user.role, 'STUDENT');
    assert.equal(body.user.passwordHash, undefined);
  });

  it('rejects duplicate signup and invalid login', async () => {
    const dupRes = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Priya Duplicate',
        email: 'priya@srm.edu',
        password: 'Password123',
        collegeName: 'SRM Institute',
      }),
    });
    assert.equal(dupRes.status, 409);

    const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'priya@srm.edu',
        password: 'WrongPassword',
      }),
    });
    assert.equal(badLogin.status, 401);
  });

  it('authenticates /api/auth/me with Bearer JWT and protects /api/admin/places by role', async () => {
    const meNoAuth = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(meNoAuth.status, 401);

    const studentLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'student@annauniv.edu',
        password: 'Student@123',
      }),
    });
    assert.equal(studentLogin.status, 200);
    const { token: studentToken } = await studentLogin.json();

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(meRes.status, 200);
    const meBody = await meRes.json();
    assert.equal(meBody.user.role, 'STUDENT');

    const studentAdminRes = await fetch(`${baseUrl}/api/admin/places`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(studentAdminRes.status, 403);
  });

  it('allows admin to create, pause, and delete places synced with explorer API', async () => {
    const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@bunkandgo.edu',
        password: 'Admin@123',
      }),
    });
    assert.equal(adminLogin.status, 200);
    const { token: adminToken } = await adminLogin.json();

    const createRes = await fetch(`${baseUrl}/api/admin/places`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: "Elliot's Beach",
        city: 'Chennai',
        category: 'SPOT',
        latitude: 13.0002,
        longitude: 80.2722,
        costPerPerson: 0,
        rating: 4.7,
        description: 'Breezy student hangout spot in Besant Nagar.',
        isAvailable: true,
      }),
    });
    assert.equal(createRes.status, 201);
    const { place: created } = await createRes.json();
    assert.equal(created.name, "Elliot's Beach");

    const explorerRes = await fetch(`${baseUrl}/api/destinations/Chennai/places?category=SPOT`);
    assert.equal(explorerRes.status, 200);
    const explorerBody = await explorerRes.json();
    assert.ok(explorerBody.places.some((p) => p.id === created.id));

    const pauseRes = await fetch(`${baseUrl}/api/admin/places/${created.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ isAvailable: false }),
    });
    assert.equal(pauseRes.status, 200);

    const explorerAfterPause = await fetch(`${baseUrl}/api/destinations/Chennai/places?category=SPOT`);
    const pausedBody = await explorerAfterPause.json();
    assert.ok(!pausedBody.places.some((p) => p.id === created.id));

    const deleteRes = await fetch(`${baseUrl}/api/admin/places/${created.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(deleteRes.status, 200);
  });
});
