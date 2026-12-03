import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { initSchema, resetPgliteForTests } from '../db/index.js';
import { seedDatabase } from '../db/seed.js';

const app = createApp();

describe('Store Rating Platform API', () => {
  beforeAll(async () => {
    await resetPgliteForTests();
    await initSchema();
    await seedDatabase();
  });

  afterAll(async () => {
    await resetPgliteForTests();
  });

  describe('Auth & Validations', () => {
    it('rejects signup with invalid name (<20 chars), weak password, or invalid email', async () => {
      const shortNameRes = await request(app).post('/api/auth/signup').send({
        name: 'Too Short Name',
        email: 'bad-email',
        address: '123 Main Street',
        password: 'weak',
      });
      expect(shortNameRes.status).toBe(400);

      const noUpperRes = await request(app).post('/api/auth/signup').send({
        name: 'Valid Twenty Plus Character Name',
        email: 'validuser@example.com',
        address: '123 Main Street',
        password: 'lowercase!1',
      });
      expect(noUpperRes.status).toBe(400);
      expect(noUpperRes.body.error).toMatch(/uppercase/i);

      const noSpecialRes = await request(app).post('/api/auth/signup').send({
        name: 'Valid Twenty Plus Character Name',
        email: 'validuser@example.com',
        address: '123 Main Street',
        password: 'NoSpecial123',
      });
      expect(noSpecialRes.status).toBe(400);
      expect(noSpecialRes.body.error).toMatch(/special character/i);

      const tooLongAddressRes = await request(app)
        .post('/api/auth/signup')
        .send({
          name: 'Valid Twenty Plus Character Name',
          email: 'validuser@example.com',
          address: 'A'.repeat(401),
          password: 'Valid@Password1',
        });
      expect(tooLongAddressRes.status).toBe(400);
    });

    it('registers a normal user, logs in, and updates password', async () => {
      const signupRes = await request(app).post('/api/auth/signup').send({
        name: 'Benjamin Franklin Test Account',
        email: 'benjamin@example.com',
        address: '1776 Independence Hall, Philadelphia, PA 19106',
        password: 'Test@Password1',
      });
      expect(signupRes.status).toBe(201);
      expect(signupRes.body.user.role).toBe('NORMAL_USER');
      expect(signupRes.body.token).toBeTruthy();

      const loginRes = await request(app).post('/api/auth/login').send({
        email: 'benjamin@example.com',
        password: 'Test@Password1',
      });
      expect(loginRes.status).toBe(200);
      const token = loginRes.body.token;

      const updateRes = await request(app)
        .patch('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: 'Test@Password1',
          newPassword: 'New@Password2',
        });
      expect(updateRes.status).toBe(200);

      const reloginOld = await request(app).post('/api/auth/login').send({
        email: 'benjamin@example.com',
        password: 'Test@Password1',
      });
      expect(reloginOld.status).toBe(401);

      const reloginNew = await request(app).post('/api/auth/login').send({
        email: 'benjamin@example.com',
        password: 'New@Password2',
      });
      expect(reloginNew.status).toBe(200);
    });
  });

  describe('Role-Based Access Control & Functionalities', () => {
    let adminToken = '';
    let normalToken = '';
    let ownerToken = '';

    beforeAll(async () => {
      const adminLogin = await request(app).post('/api/auth/login').send({
        email: 'admin@storepulse.com',
        password: 'Admin@1234',
      });
      adminToken = adminLogin.body.token;

      const normalLogin = await request(app).post('/api/auth/login').send({
        email: 'jonathan@example.com',
        password: 'User@12345',
      });
      normalToken = normalLogin.body.token;

      const ownerLogin = await request(app).post('/api/auth/login').send({
        email: 'eleanor@roastcraft.com',
        password: 'Owner@1234',
      });
      ownerToken = ownerLogin.body.token;
    });

    it('blocks non-admin from admin routes and non-owner from owner routes', async () => {
      const r1 = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${normalToken}`);
      expect(r1.status).toBe(403);

      const r2 = await request(app)
        .get('/api/owner/dashboard')
        .set('Authorization', `Bearer ${normalToken}`);
      expect(r2.status).toBe(403);

      const r3 = await request(app)
        .get('/api/stores')
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(r3.status).toBe(403);
    });

    it('allows System Admin to view dashboard stats, filter/sort users & stores, view store owner rating, and add users/stores', async () => {
      const dashRes = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(dashRes.status).toBe(200);
      expect(dashRes.body.totalUsers).toBeGreaterThanOrEqual(8);
      expect(dashRes.body.totalStores).toBeGreaterThanOrEqual(4);
      expect(dashRes.body.totalRatings).toBeGreaterThanOrEqual(9);

      const usersRes = await request(app)
        .get('/api/admin/users?role=STORE_OWNER&sortBy=name&sortOrder=desc')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(usersRes.status).toBe(200);
      expect(usersRes.body.users.length).toBeGreaterThanOrEqual(3);
      expect(
        usersRes.body.users.every((u) => u.role === 'STORE_OWNER')
      ).toBe(true);

      const eleanor = usersRes.body.users.find(
        (u) => u.email === 'eleanor@roastcraft.com'
      );
      expect(eleanor).toBeTruthy();

      const detailsRes = await request(app)
        .get(`/api/admin/users/${eleanor.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(detailsRes.status).toBe(200);
      expect(detailsRes.body.user.rating).toBe(4.5);
      expect(detailsRes.body.user.stores.length).toBe(1);

      const newAdminRes = await request(app)
        .post('/api/admin/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Victoria Sterling Secondary Admin',
          email: 'victoria.admin@storepulse.com',
          address: '500 Capitol Mall, Sacramento, CA 95814',
          password: 'Admin@9876',
          role: 'SYSTEM_ADMIN',
        });
      expect(newAdminRes.status).toBe(201);
      expect(newAdminRes.body.user.role).toBe('SYSTEM_ADMIN');

      const newStoreRes = await request(app)
        .post('/api/admin/stores')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Horizon Tech & Vinyl Records',
          email: 'contact@horizonvinyl.com',
          address: '303 Sunset Boulevard, Los Angeles, CA 90028',
          createOwnerAccount: true,
          ownerName: 'Gabriel Horizon Store Owner',
          ownerEmail: 'gabriel@horizonvinyl.com',
          ownerAddress: '303 Sunset Boulevard, Los Angeles, CA 90028',
          ownerPassword: 'Owner@5678',
        });
      expect(newStoreRes.status).toBe(201);
      expect(newStoreRes.body.store.ownerName).toBe(
        'Gabriel Horizon Store Owner'
      );

      const storesRes = await request(app)
        .get('/api/admin/stores?name=Horizon&sortBy=name&sortOrder=asc')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(storesRes.status).toBe(200);
      expect(storesRes.body.stores.length).toBe(1);
    });

    it('allows Normal User to search stores, submit and modify ratings (1-5)', async () => {
      const listRes = await request(app)
        .get('/api/stores?search=Horizon&sortBy=name&sortOrder=asc')
        .set('Authorization', `Bearer ${normalToken}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body.stores.length).toBe(1);
      const store = listRes.body.stores[0];
      expect(store.userRating).toBeNull();

      const badRating = await request(app)
        .put(`/api/stores/${store.id}/rating`)
        .set('Authorization', `Bearer ${normalToken}`)
        .send({ rating: 6 });
      expect(badRating.status).toBe(400);

      const submitRes = await request(app)
        .put(`/api/stores/${store.id}/rating`)
        .set('Authorization', `Bearer ${normalToken}`)
        .send({ rating: 4 });
      expect(submitRes.status).toBe(200);
      expect(submitRes.body.userRating).toBe(4);
      expect(submitRes.body.overallRating).toBe(4);

      const modifyRes = await request(app)
        .put(`/api/stores/${store.id}/rating`)
        .set('Authorization', `Bearer ${normalToken}`)
        .send({ rating: 5 });
      expect(modifyRes.status).toBe(200);
      expect(modifyRes.body.userRating).toBe(5);
      expect(modifyRes.body.overallRating).toBe(5);
    });

    it('allows Store Owner to view average rating and list of raters with sorting & filtering', async () => {
      const ownerRes = await request(app)
        .get('/api/owner/dashboard?sortBy=name&sortOrder=asc')
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(ownerRes.status).toBe(200);
      expect(ownerRes.body.averageRating).toBe(4.5);
      expect(ownerRes.body.totalRatings).toBe(4);
      expect(ownerRes.body.raters.length).toBe(4);

      const filteredOwnerRes = await request(app)
        .get('/api/owner/dashboard?name=Priya')
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(filteredOwnerRes.status).toBe(200);
      expect(filteredOwnerRes.body.raters.length).toBe(1);
      expect(filteredOwnerRes.body.raters[0].rating).toBe(4);
    });

    it('rejects duplicate emails and dynamically recalculates ratings when a user modifies a rating', async () => {
      const dupSignup = await request(app).post('/api/auth/signup').send({
        name: 'Duplicate Email Verification User',
        email: 'jonathan@example.com',
        address: '100 Main St',
        password: 'Valid@Password1',
      });
      expect(dupSignup.status).toBe(409);

      const searchByAddress = await request(app)
        .get('/api/stores?address=Seattle&sortBy=overallRating&sortOrder=desc')
        .set('Authorization', `Bearer ${normalToken}`);
      expect(searchByAddress.status).toBe(200);
      expect(searchByAddress.body.stores.length).toBe(1);
      const roastCraft = searchByAddress.body.stores[0];
      expect(roastCraft.overallRating).toBe(4.5);
      expect(roastCraft.userRating).toBe(5);

      const updateRating = await request(app)
        .put(`/api/stores/${roastCraft.id}/rating`)
        .set('Authorization', `Bearer ${normalToken}`)
        .send({ rating: 1 });
      expect(updateRating.status).toBe(200);
      expect(updateRating.body.overallRating).toBe(3.5);

      const ownerUpdated = await request(app)
        .get('/api/owner/dashboard')
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(ownerUpdated.status).toBe(200);
      expect(ownerUpdated.body.averageRating).toBe(3.5);
    });
  });
});
