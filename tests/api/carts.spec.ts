import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import Ajv from 'ajv';
import path from 'path';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { DataProvider } from '../../utils/DataReader';

dotenv.config({ override: true });

test.describe('FakeStore Carts API Tests', () => {

    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const CART_ID = Number(process.env.CART_ID ?? 1);
    const USER_ID = Number(process.env.USER_ID ?? 1);
    const LIMIT = Number(process.env.LIMIT ?? 3);
    const START_DATE = process.env.START_DATE || '2019-12-10';
    const END_DATE = process.env.END_DATE || '2020-10-10';

    // ---------------------------------------------------------
    // GET - All Carts
    // ---------------------------------------------------------

    test('GET - All Carts @master @sanity @api', async ({ request }) => {

        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CARTS}`);

        expect(response.status(), 'Expected 200 for all carts').toBe(200);

        const responseBody = await response.json();

        expect(Array.isArray(responseBody), 'Response should be an array').toBeTruthy();
        expect(responseBody.length, 'Expected at least one cart').toBeGreaterThan(0);

        console.log('✅ Non-empty cart list returned');
    });

    // ---------------------------------------------------------
    // GET - Cart by ID
    // ---------------------------------------------------------

    test('GET - Cart by ID @master @sanity @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID))}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for a valid cart id').toBe(200);

        const responseBody = await response.json();

        expect(responseBody.id, 'Returned cart id should match the requested id').toBe(CART_ID);
        expect(responseBody.userId, 'Cart should have a userId').toBeTruthy();
        expect(Array.isArray(responseBody.products), 'Cart should have a products array').toBeTruthy();

        console.log('✅ Cart returned and id matches the requested id');
    });

    // ---------------------------------------------------------
    // GET - Carts by Date Range
    // ---------------------------------------------------------

    test('GET - Carts by Date Range @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_CARTS_BY_DATE_RANGE
            .replace('{startdate}', START_DATE)
            .replace('{enddate}', END_DATE)}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for carts by date range').toBe(200);

        const responseBody = await response.json();

        expect(Array.isArray(responseBody), 'Response should be an array').toBeTruthy();

        const start = new Date(START_DATE).getTime();
        const end = new Date(END_DATE).getTime();

        responseBody.forEach((cart: any) => {
            const cartDate = new Date(cart.date).getTime();
            expect(cartDate, `Cart ${cart.id} date should be within the requested range`).toBeGreaterThanOrEqual(start);
            expect(cartDate, `Cart ${cart.id} date should be within the requested range`).toBeLessThanOrEqual(end);
        });

        console.log('✅ All returned carts fall within the requested date range');
    });

    // ---------------------------------------------------------
    // GET - User Cart
    // ---------------------------------------------------------

    test('GET - User Cart @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_USER_CART.replace('{userId}', String(USER_ID))}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for a user cart').toBe(200);

        const responseBody = await response.json();

        expect(Array.isArray(responseBody), 'Response should be an array').toBeTruthy();

        responseBody.forEach((cart: any) => {
            expect(cart.userId, `Cart ${cart.id} should belong to user ${USER_ID}`).toBe(USER_ID);
        });

        console.log(`✅ Returned carts belong to user ${USER_ID}`);
    });

    // ---------------------------------------------------------
    // GET - Carts with Limit
    // ---------------------------------------------------------

    test('GET - Carts with Limit @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(LIMIT))}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for limited carts').toBe(200);

        const responseBody = await response.json();

        expect(Array.isArray(responseBody), 'Response should be an array').toBeTruthy();
        expect(responseBody.length, 'Returned cart count should match the requested limit').toBe(LIMIT);

        console.log('✅ Limited carts matched the requested limit');
    });

    // ---------------------------------------------------------
    // GET - Sort Carts Ascending / Descending
    // ---------------------------------------------------------

    test('GET - Sort Carts Ascending @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_CARTS_SORTED.replace('{order}', 'asc')}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for ascending sort').toBe(200);

        const responseBody = await response.json();
        const ids = responseBody.map((cart: any) => cart.id);
        const sortedAsc = [...ids].sort((a: number, b: number) => a - b);

        expect(ids, 'Cart ids should be in ascending order').toEqual(sortedAsc);

        console.log('✅ Cart ids are in ascending order');
    });

    test('GET - Sort Carts Descending @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_CARTS_SORTED.replace('{order}', 'desc')}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for descending sort').toBe(200);

        const responseBody = await response.json();
        const ids = responseBody.map((cart: any) => cart.id);
        const sortedDesc = [...ids].sort((a: number, b: number) => b - a);

        expect(ids, 'Cart ids should be in descending order').toEqual(sortedDesc);

        console.log('✅ Cart ids are in descending order');
    });

    // ---------------------------------------------------------
    // POST - Create Cart
    // ---------------------------------------------------------

    test('POST - Create Cart @master @regression @api', async ({ request }) => {

        const payload = RandomDataUtil.generateCartPayload(USER_ID);

        const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: payload });

        expect(response.status(), 'Expected 201 when creating a cart').toBe(201);

        const responseBody = await response.json();

        expect(responseBody.id, 'A cart id should be returned').toBeTruthy();
        expect(responseBody.userId, 'Response userId should match the submitted userId').toBe(USER_ID);
        expect(responseBody.products, 'Response products should match the submitted products').toEqual(payload.products);

        console.log('✅ Cart created and returned with the submitted data');
    });

    // ---------------------------------------------------------
    // PUT - Update Cart
    // ---------------------------------------------------------

    test('PUT - Update Cart @master @regression @api', async ({ request }) => {

        const updatedQuantity = 9;
        const payload = {
            userId: USER_ID,
            date: RandomDataUtil.getCurrentDate(),
            products: [{ productId: 1, quantity: updatedQuantity }],
        };
        const url = `${BASE_URL}${Routes.UPDATE_CART.replace('{id}', String(CART_ID))}`;

        const response = await request.put(url, { data: payload });

        expect(response.status(), 'Expected 200 when updating a cart').toBe(200);

        const responseBody = await response.json();

        expect(responseBody.id, 'Returned cart id should match the requested id').toBe(CART_ID);
        expect(responseBody.products[0].quantity, 'Updated product quantity should be reflected').toBe(updatedQuantity);

        console.log('✅ Cart updated and the quantity change is reflected');
    });

    // ---------------------------------------------------------
    // DELETE - Cart
    // ---------------------------------------------------------

    test('DELETE - Cart @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.DELETE_CART.replace('{id}', String(CART_ID))}`;

        const response = await request.delete(url);

        expect(response.status(), 'Expected 200 when deleting a cart').toBe(200);

        const responseBody = await response.json();

        expect(responseBody, 'Delete should return the deleted cart').toBeTruthy();
        expect(responseBody.id, 'Deleted cart id should match the requested id').toBe(CART_ID);

        console.log('✅ Cart delete request processed successfully');
    });

    // ---------------------------------------------------------
    // JSON Schema - Cart Response
    // ---------------------------------------------------------

    test('SCHEMA - Cart Response @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID))}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for cart schema check').toBe(200);

        const responseBody = await response.json();
        const schema = DataProvider.readJson(path.resolve(__dirname, '../../api/schemas/cart_api_schema.json'));

        const ajv = new Ajv();
        const validate = ajv.compile(schema);
        const isValid = validate(responseBody);

        expect(isValid, `Cart response failed schema validation: ${JSON.stringify(validate.errors)}`).toBeTruthy();

        console.log('✅ Cart response conforms to the expected JSON schema');
    });
});
