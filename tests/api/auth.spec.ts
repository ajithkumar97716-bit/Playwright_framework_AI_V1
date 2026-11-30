import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';

dotenv.config({ override: true });

test.describe('FakeStore Auth API Tests', () => {

    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const USERNAME = process.env.USERNAME || '';
    const PASSWORD = process.env.PASSWORD || '';

    // ---------------------------------------------------------
    // POST - Successful Login
    // ---------------------------------------------------------

    test('POST - Successful Login @master @sanity @api', async ({ request }) => {

        const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
            data: { username: USERNAME, password: PASSWORD },
        });

        expect(response.status(), 'Expected a successful login to return 201').toBe(201);

        const responseBody = await response.json();

        expect(responseBody, 'Login response should contain a token').toHaveProperty('token');
        expect(typeof responseBody.token, 'Token should be a string').toBe('string');
        expect(responseBody.token.length, 'Token should not be empty').toBeGreaterThan(0);

        console.log('✅ Successful login returned a non-empty token');
    });

    // ---------------------------------------------------------
    // POST - Invalid Login
    // ---------------------------------------------------------

    test('POST - Invalid Login @master @regression @api', async ({ request }) => {

        const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
            data: { username: 'invalid_user', password: 'invalid_password' },
        });

        expect(response.status(), 'Expected an invalid login to return 401').toBe(401);

        const responseBody = (await response.text()).trim();

        expect(responseBody, 'Expected the authentication error message').toBe('username or password is incorrect');

        console.log('✅ Invalid login returned the expected 401 error');
    });
});
