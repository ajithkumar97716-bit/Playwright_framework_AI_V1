/**
 * Test Case: OpenCart UI + Admin + MySQL End-to-End Customer Validation
 *
 * Tags: @master @regression @db @end-to-end
 *
 * Steps:
 * 1) Register a new customer through the frontend using dynamically generated data
 * 2) Verify the registration succeeded
 * 3) Verify the same customer in the OpenCart Admin Portal
 * 4) Verify the same customer in the MySQL oc_customer table
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { executeQuery } from '../../utils/dbClient';

// This scenario writes real data to the store (registers a customer and logs into
// the admin portal), so it must not run in parallel with other UI tests that share
// the same store state.
test.describe.configure({ mode: 'serial' });

test('OpenCart UI + Admin + MySQL customer validation @master @regression @db @end-to-end', async ({
    page,
    homePage,
    registerPage,
    registerSuccessPage,
    adminLoginPage,
    adminDashboardPage,
    adminCustomerListPage,
    adminCustomerFormPage,
}) => {

    const APP_URL = process.env.WEB_APP_URL || 'http://localhost/opencart/upload/';
    const ADMIN_URL = process.env.WEB_ADMIN_URL || 'http://localhost/opencart/upload/admin/index.php';
    const ADMIN_USERNAME = process.env.ADMIN_USERNAME || '';
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';

    const customer = {
        firstName: RandomDataUtil.getFirstName(),
        lastName: RandomDataUtil.getLastName(),
        email: RandomDataUtil.getEmail(),
        password: RandomDataUtil.getPassword(12),
    };

    await test.step('1) Register a new customer through the frontend', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
        await homePage.clickMyAccount();
        await homePage.clickRegister();
        expect(await registerPage.isRegisterPageExists()).toBeTruthy();
        await registerPage.completeRegistration(customer.firstName, customer.lastName, customer.email, customer.password);
    });

    await test.step('2) Verify the registration succeeded', async () => {
        expect(await registerSuccessPage.isRegisterSuccessPageExists()).toBeTruthy();
        expect(await registerSuccessPage.getSuccessMessage()).toContain('Your Account Has Been Created!');
    });

    await test.step('3) Verify the customer in the Admin Portal', async () => {
        await page.goto(ADMIN_URL);
        expect(await adminLoginPage.isAdminLoginPageExists()).toBeTruthy();
        await adminLoginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD);
        expect(await adminDashboardPage.isDashboardExists()).toBeTruthy();

        await adminDashboardPage.openCustomers();
        await adminCustomerListPage.filterByEmail(customer.email);
        expect(await adminCustomerListPage.isCustomerDisplayed(customer.email)).toBeTruthy();

        await adminCustomerListPage.openCustomer(customer.email);
        expect(await adminCustomerFormPage.isCustomerFormExists()).toBeTruthy();
        expect(await adminCustomerFormPage.getFirstName()).toBe(customer.firstName);
        expect(await adminCustomerFormPage.getLastName()).toBe(customer.lastName);
        expect(await adminCustomerFormPage.getEmail()).toBe(customer.email);
        expect(await adminCustomerFormPage.isStatusEnabled()).toBeTruthy();
    });

    await test.step('4) Verify the customer in the MySQL oc_customer table', async () => {
        // The MySQL connection is opened and closed inside executeQuery (try/finally),
        // so it is released reliably even when an assertion below fails.
        const rows: any = await executeQuery(
            'SELECT customer_id, firstname, lastname, email, status, date_added FROM oc_customer WHERE email = ?',
            [customer.email]
        );

        expect(rows.length, `Expected exactly one oc_customer row for ${customer.email}`).toBe(1);

        const record = rows[0];
        expect(record.firstname, 'Database firstname should match the generated value').toBe(customer.firstName);
        expect(record.lastname, 'Database lastname should match the generated value').toBe(customer.lastName);
        expect(record.email, 'Database email should match the generated value').toBe(customer.email);
        expect(record.status, 'Registered customer should be enabled in the database').toBe(1);
        expect(record.date_added, 'date_added should be populated').toBeTruthy();
    });

    console.log('✅ ✔️ UI + Admin + MySQL customer validation completed successfully!');
});
