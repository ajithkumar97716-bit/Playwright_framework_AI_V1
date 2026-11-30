import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import Ajv from 'ajv';
import path from 'path';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { DataProvider } from '../../utils/DataReader';

dotenv.config({ override: true });

test.describe('FakeStore Users API Tests', () => {

    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const USER_ID = Number(process.env.USER_ID ?? 1);
    const LIMIT = Number(process.env.LIMIT ?? 3);

    // ---------------------------------------------------------
    // GET - All Users
    // ---------------------------------------------------------

    test('GET - All Users @master @sanity @api', async ({ request }) => {

        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);

        expect(response.status(), 'Expected 200 for all users').toBe(200);

        const responseBody = await response.json();

        expect(Array.isArray(responseBody), 'Response should be an array').toBeTruthy();
        expect(responseBody.length, 'Expected at least one user').toBeGreaterThan(0);

        console.log('✅ Non-empty user list returned');
    });

    // ---------------------------------------------------------
    // GET - User by ID
    // ---------------------------------------------------------

    test('GET - User by ID @master @sanity @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID))}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for a valid user id').toBe(200);

        const responseBody = await response.json();

        expect(responseBody.id, 'Returned user id should match the requested id').toBe(USER_ID);
        expect(responseBody.username, 'User should have a username').toBeTruthy();

        console.log('✅ User returned and id matches the requested id');
    });

    // ---------------------------------------------------------
    // GET - Users with Limit
    // ---------------------------------------------------------

    test('GET - Users with Limit @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(LIMIT))}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for limited users').toBe(200);

        const responseBody = await response.json();

        expect(Array.isArray(responseBody), 'Response should be an array').toBeTruthy();
        expect(responseBody.length, 'Returned user count should match the requested limit').toBe(LIMIT);

        console.log('✅ Limited users matched the requested limit');
    });

    // ---------------------------------------------------------
    // GET - Sort Users Ascending / Descending
    // ---------------------------------------------------------

    test('GET - Sort Users Ascending @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_USERS_SORTED.replace('{order}', 'asc')}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for ascending sort').toBe(200);

        const responseBody = await response.json();
        const ids = responseBody.map((user: any) => user.id);
        const sortedAsc = [...ids].sort((a: number, b: number) => a - b);

        expect(ids, 'User ids should be in ascending order').toEqual(sortedAsc);

        console.log('✅ User ids are in ascending order');
    });

    test('GET - Sort Users Descending @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_USERS_SORTED.replace('{order}', 'desc')}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for descending sort').toBe(200);

        const responseBody = await response.json();
        const ids = responseBody.map((user: any) => user.id);
        const sortedDesc = [...ids].sort((a: number, b: number) => b - a);

        expect(ids, 'User ids should be in descending order').toEqual(sortedDesc);

        console.log('✅ User ids are in descending order');
    });

    // ---------------------------------------------------------
    // POST - Create User
    // ---------------------------------------------------------

    test('POST - Create User @master @regression @api', async ({ request }) => {

        const payload = RandomDataUtil.generateUserPayload();

        const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });

        expect(response.status(), 'Expected 201 when creating a user').toBe(201);

        const responseBody = await response.json();

        expect(responseBody.id, 'A generated user id should be returned').toBeTruthy();
        expect(typeof responseBody.id, 'User id should be a number').toBe('number');

        console.log('✅ User created and a generated id was returned');
    });

    // ---------------------------------------------------------
    // PUT - Update User
    // ---------------------------------------------------------

    test('PUT - Update User @master @regression @api', async ({ request }) => {

        const payload = RandomDataUtil.generateUserUpdatePayload();
        const url = `${BASE_URL}${Routes.UPDATE_USER.replace('{id}', String(USER_ID))}`;

        const response = await request.put(url, { data: payload });

        expect(response.status(), 'Expected 200 when updating a user').toBe(200);

        const responseBody = await response.json();

        expect(responseBody.username, 'Response username should reflect the update').toBe(payload.username);
        expect(responseBody.email, 'Response email should reflect the update').toBe(payload.email);

        console.log('✅ User updated and response reflects the changes');
    });

    // ---------------------------------------------------------
    // DELETE - User
    // ---------------------------------------------------------

    test('DELETE - User @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.DELETE_USER.replace('{id}', String(USER_ID))}`;

        const response = await request.delete(url);

        expect(response.status(), 'Expected 200 when deleting a user').toBe(200);

        const responseBody = await response.json();

        expect(responseBody, 'Delete should return the deleted user').toBeTruthy();
        expect(responseBody.id, 'Deleted user id should match the requested id').toBe(USER_ID);

        console.log('✅ User delete request processed successfully');
    });

    // ---------------------------------------------------------
    // JSON Schema - User Response
    // ---------------------------------------------------------

    test('SCHEMA - User Response @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID))}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for user schema check').toBe(200);

        const responseBody = await response.json();
        const schema = DataProvider.readJson(path.resolve(__dirname, '../../api/schemas/user_api_schema.json'));

        const ajv = new Ajv();
        const validate = ajv.compile(schema);
        const isValid = validate(responseBody);

        expect(isValid, `User response failed schema validation: ${JSON.stringify(validate.errors)}`).toBeTruthy();

        console.log('✅ User response conforms to the expected JSON schema');
    });
});
