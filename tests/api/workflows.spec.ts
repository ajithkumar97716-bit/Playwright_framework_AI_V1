import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config({ override: true });

test.describe.serial('FakeStore CRUD Workflow Tests', () => {

    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const USER_ID = Number(process.env.USER_ID ?? 1);

    // ---------------------------------------------------------
    // Product CRUD Workflow
    // ---------------------------------------------------------

    test('WORKFLOW - Product CRUD @master @regression @api @end-to-end', async ({ request }) => {

        // 1) Create a product
        const createPayload = RandomDataUtil.generateProductPayload();

        const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: createPayload });

        expect(createResponse.status(), 'Expected 201 when creating a product').toBe(201);

        const created = await createResponse.json();
        const createdId = created.id;

        expect(createdId, 'Create should return a product id').toBeTruthy();

        // 2) Update the same product using the created id
        const updatePayload = RandomDataUtil.generateUpdatedProductPayload();
        const updateUrl = `${BASE_URL}${Routes.UPDATE_PRODUCT.replace('{id}', String(createdId))}`;

        const updateResponse = await request.put(updateUrl, { data: updatePayload });

        expect(updateResponse.status(), 'Expected 200 when updating the product').toBe(200);

        const updated = await updateResponse.json();

        expect(updated.id, 'Updated product id should match the created id').toBe(createdId);
        expect(updated.title, 'Updated title should reflect the new value').toBe(updatePayload.title);
        expect(updated.price, 'Updated price should reflect the new value').toBe(updatePayload.price);

        // 3) Delete the same product using the created id
        const deleteUrl = `${BASE_URL}${Routes.DELETE_PRODUCT.replace('{id}', String(createdId))}`;

        const deleteResponse = await request.delete(deleteUrl);

        expect(deleteResponse.status(), 'Expected 200 when deleting the product').toBe(200);

        console.log('✅ Product create → update → delete workflow completed');
    });

    // ---------------------------------------------------------
    // User CRUD Workflow
    // ---------------------------------------------------------

    test('WORKFLOW - User CRUD @master @regression @api @end-to-end', async ({ request }) => {

        // 1) Create a user
        const createPayload = RandomDataUtil.generateUserPayload();

        const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: createPayload });

        expect(createResponse.status(), 'Expected 201 when creating a user').toBe(201);

        const created = await createResponse.json();
        const createdId = created.id;

        expect(createdId, 'Create should return a user id').toBeTruthy();

        // 2) Update the same user using the created id
        const updatePayload = RandomDataUtil.generateUserUpdatePayload();
        const updateUrl = `${BASE_URL}${Routes.UPDATE_USER.replace('{id}', String(createdId))}`;

        const updateResponse = await request.put(updateUrl, { data: updatePayload });

        expect(updateResponse.status(), 'Expected 200 when updating the user').toBe(200);

        const updated = await updateResponse.json();

        expect(updated.username, 'Updated username should reflect the new value').toBe(updatePayload.username);
        expect(updated.email, 'Updated email should reflect the new value').toBe(updatePayload.email);

        // 3) Delete the same user using the created id
        const deleteUrl = `${BASE_URL}${Routes.DELETE_USER.replace('{id}', String(createdId))}`;

        const deleteResponse = await request.delete(deleteUrl);

        expect(deleteResponse.status(), 'Expected 200 when deleting the user').toBe(200);

        console.log('✅ User create → update → delete workflow completed');
    });

    // ---------------------------------------------------------
    // Cart CRUD Workflow
    // ---------------------------------------------------------

    test('WORKFLOW - Cart CRUD @master @regression @api @end-to-end', async ({ request }) => {

        // 1) Create a cart
        const createPayload = RandomDataUtil.generateCartPayload(USER_ID);

        const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: createPayload });

        expect(createResponse.status(), 'Expected 201 when creating a cart').toBe(201);

        const created = await createResponse.json();
        const createdId = created.id;

        expect(createdId, 'Create should return a cart id').toBeTruthy();
        expect(created.userId, 'Created cart should belong to the submitted user').toBe(USER_ID);
        expect(created.products, 'Created cart should contain the submitted products').toEqual(createPayload.products);

        // 2) Update the same cart using the created id
        const updatedQuantity = 7;
        const updatePayload = {
            userId: USER_ID,
            date: RandomDataUtil.getCurrentDate(),
            products: [{ productId: 1, quantity: updatedQuantity }],
        };
        const updateUrl = `${BASE_URL}${Routes.UPDATE_CART.replace('{id}', String(createdId))}`;

        const updateResponse = await request.put(updateUrl, { data: updatePayload });

        expect(updateResponse.status(), 'Expected 200 when updating the cart').toBe(200);

        const updated = await updateResponse.json();

        expect(updated.id, 'Updated cart id should match the created id').toBe(createdId);
        expect(updated.products[0].quantity, 'Updated quantity should be reflected').toBe(updatedQuantity);

        // 3) Delete the same cart using the created id
        const deleteUrl = `${BASE_URL}${Routes.DELETE_CART.replace('{id}', String(createdId))}`;

        const deleteResponse = await request.delete(deleteUrl);

        expect(deleteResponse.status(), 'Expected 200 when deleting the cart').toBe(200);

        console.log('✅ Cart create → update → delete workflow completed');
    });
});
