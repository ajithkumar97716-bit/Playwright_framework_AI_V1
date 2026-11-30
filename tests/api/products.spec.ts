import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import Ajv from 'ajv';
import path from 'path';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { DataProvider } from '../../utils/DataReader';

dotenv.config({ override: true });

test.describe('FakeStore Products API Tests', () => {

    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const PRODUCT_ID = Number(process.env.PRODUCT_ID ?? 1);
    const LIMIT = Number(process.env.LIMIT ?? 3);
    const CATEGORY = 'electronics';

    // ---------------------------------------------------------
    // GET - All Products
    // ---------------------------------------------------------

    test('GET - All Products @master @sanity @api', async ({ request }) => {

        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`);

        expect(response.status(), 'Expected 200 for all products').toBe(200);

        const responseBody = await response.json();

        expect(Array.isArray(responseBody), 'Response should be an array').toBeTruthy();
        expect(responseBody.length, 'Expected at least one product').toBeGreaterThan(0);

        responseBody.forEach((product: any) => {
            expect(product, 'Product should have an id').toHaveProperty('id');
            expect(product, 'Product should have a title').toHaveProperty('title');
            expect(product, 'Product should have a price').toHaveProperty('price');
            expect(product, 'Product should have a category').toHaveProperty('category');
            expect(product, 'Product should have an image').toHaveProperty('image');
        });

        console.log('✅ All products returned with the expected structure');
    });

    // ---------------------------------------------------------
    // GET - Product by ID
    // ---------------------------------------------------------

    test('GET - Product by ID @master @sanity @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID))}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for a valid product id').toBe(200);

        const responseBody = await response.json();

        expect(responseBody.id, 'Returned product id should match the requested id').toBe(PRODUCT_ID);
        expect(responseBody.title, 'Product should have a title').toBeTruthy();
        expect(typeof responseBody.price, 'Product price should be a number').toBe('number');
        expect(responseBody.category, 'Product should have a category').toBeTruthy();
        expect(responseBody.image, 'Product should have an image').toBeTruthy();

        console.log('✅ Product returned and id matches the requested id');
    });

    // ---------------------------------------------------------
    // GET - Products with Limit
    // ---------------------------------------------------------

    test('GET - Products with Limit @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(LIMIT))}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for limited products').toBe(200);

        const responseBody = await response.json();

        expect(Array.isArray(responseBody), 'Response should be an array').toBeTruthy();
        expect(responseBody.length, 'Returned product count should match the requested limit').toBe(LIMIT);

        console.log('✅ Limited products matched the requested limit');
    });

    // ---------------------------------------------------------
    // GET - Sort Products Ascending / Descending
    // ---------------------------------------------------------

    test('GET - Sort Products Ascending @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_PRODUCTS_SORTED.replace('{order}', 'asc')}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for ascending sort').toBe(200);

        const responseBody = await response.json();
        const ids = responseBody.map((product: any) => product.id);
        const sortedAsc = [...ids].sort((a: number, b: number) => a - b);

        expect(ids, 'Product ids should be in ascending order').toEqual(sortedAsc);

        console.log('✅ Product ids are in ascending order');
    });

    test('GET - Sort Products Descending @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_PRODUCTS_SORTED.replace('{order}', 'desc')}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for descending sort').toBe(200);

        const responseBody = await response.json();
        const ids = responseBody.map((product: any) => product.id);
        const sortedDesc = [...ids].sort((a: number, b: number) => b - a);

        expect(ids, 'Product ids should be in descending order').toEqual(sortedDesc);

        console.log('✅ Product ids are in descending order');
    });

    // ---------------------------------------------------------
    // GET - All Categories
    // ---------------------------------------------------------

    test('GET - All Product Categories @master @sanity @api', async ({ request }) => {

        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`);

        expect(response.status(), 'Expected 200 for all categories').toBe(200);

        const responseBody = await response.json();

        expect(Array.isArray(responseBody), 'Categories should be an array').toBeTruthy();
        expect(responseBody.length, 'Expected at least one category').toBeGreaterThan(0);

        console.log('✅ Non-empty category list returned');
    });

    // ---------------------------------------------------------
    // GET - Products by Category
    // ---------------------------------------------------------

    test('GET - Products by Category @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_PRODUCTS_BY_CATEGORY.replace('{category}', CATEGORY)}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for products by category').toBe(200);

        const responseBody = await response.json();

        expect(Array.isArray(responseBody), 'Response should be an array').toBeTruthy();
        expect(responseBody.length, 'Expected at least one product in the category').toBeGreaterThan(0);

        responseBody.forEach((product: any) => {
            expect(product.category, `Product ${product.id} should belong to ${CATEGORY}`).toBe(CATEGORY);
        });

        console.log(`✅ All products belong to the ${CATEGORY} category`);
    });

    // ---------------------------------------------------------
    // POST - Create Product
    // ---------------------------------------------------------

    test('POST - Create Product @master @regression @api', async ({ request }) => {

        const payload = RandomDataUtil.generateProductPayload();

        const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: payload });

        expect(response.status(), 'Expected 201 when creating a product').toBe(201);

        const responseBody = await response.json();

        expect(responseBody.id, 'A product id should be returned').toBeTruthy();
        expect(responseBody.title, 'Response title should match the submitted title').toBe(payload.title);
        expect(responseBody.price, 'Response price should match the submitted price').toBe(payload.price);
        expect(responseBody.category, 'Response category should match the submitted category').toBe(payload.category);

        console.log('✅ Product created and returned with the submitted data');
    });

    // ---------------------------------------------------------
    // PUT - Update Product
    // ---------------------------------------------------------

    test('PUT - Update Product @master @regression @api', async ({ request }) => {

        const payload = RandomDataUtil.generateUpdatedProductPayload();
        const url = `${BASE_URL}${Routes.UPDATE_PRODUCT.replace('{id}', String(PRODUCT_ID))}`;

        const response = await request.put(url, { data: payload });

        expect(response.status(), 'Expected 200 when updating a product').toBe(200);

        const responseBody = await response.json();

        expect(responseBody.id, 'Returned product id should match the requested id').toBe(PRODUCT_ID);
        expect(responseBody.title, 'Response title should reflect the update').toBe(payload.title);
        expect(responseBody.price, 'Response price should reflect the update').toBe(payload.price);

        console.log('✅ Product updated and response reflects the changes');
    });

    // ---------------------------------------------------------
    // DELETE - Product
    // ---------------------------------------------------------

    test('DELETE - Product @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.DELETE_PRODUCT.replace('{id}', String(PRODUCT_ID))}`;

        const response = await request.delete(url);

        expect(response.status(), 'Expected 200 when deleting a product').toBe(200);

        const responseBody = await response.json();

        expect(responseBody, 'Delete should return the deleted product').toBeTruthy();
        expect(responseBody.id, 'Deleted product id should match the requested id').toBe(PRODUCT_ID);

        console.log('✅ Product delete request processed successfully');
    });

    // ---------------------------------------------------------
    // JSON Schema - Product Response
    // ---------------------------------------------------------

    test('SCHEMA - Product Response @master @regression @api', async ({ request }) => {

        const url = `${BASE_URL}${Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID))}`;

        const response = await request.get(url);

        expect(response.status(), 'Expected 200 for product schema check').toBe(200);

        const responseBody = await response.json();
        const schema = DataProvider.readJson(path.resolve(__dirname, '../../api/schemas/product_api_schema.json'));

        const ajv = new Ajv();
        const validate = ajv.compile(schema);
        const isValid = validate(responseBody);

        expect(isValid, `Product response failed schema validation: ${JSON.stringify(validate.errors)}`).toBeTruthy();

        console.log('✅ Product response conforms to the expected JSON schema');
    });
});
