/**
 * Test Case: End-to-End Shopping Flow
 *
 * Tags: @master @sanity @regression @end-to-end
 *
 * Steps:
 * 1) Open the application
 * 2) Register a new customer using dynamically generated unique data
 * 3) Verify successful registration
 * 4) Log out
 * 5) Log in again using the newly created credentials
 * 6) Verify successful authentication
 * 7) Search for a known product
 * 8) Open the product details page
 * 9) Add the product to the cart
 * 10) Open the shopping cart
 * 11) Verify the correct product
 * 12) Verify the quantity
 * 13) Verify the product price
 * 14) Verify the applicable cart total
 * 15) Verify that the complete journey finishes without errors
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

test('End-to-End Shopping Flow test @master @sanity @regression @web @e2e @end-to-end', async ({
    homePage,
    registerPage,
    registerSuccessPage,
    loginPage,
    myAccountPage,
    logoutPage,
    searchResultsPage,
    productPage,
    cartPage,
}) => {
    const { productName, productQuantity, totalPrice } = Helper.getProductDetails();
    const customer = {
        firstName: RandomDataUtil.getFirstName(),
        lastName: RandomDataUtil.getLastName(),
        email: RandomDataUtil.getEmail(),
        password: RandomDataUtil.getPassword(12),
    };

    await test.step('1) Open the application', async () => {
        const isHomePage = await homePage.isHomePageExists();
        expect(isHomePage).toBeTruthy();
    });

    await test.step('2) Register a new customer using dynamically generated unique data', async () => {
        await homePage.clickMyAccount();
        await homePage.clickRegister();
        expect(await registerPage.isRegisterPageExists()).toBeTruthy();
        await registerPage.completeRegistration(customer.firstName, customer.lastName, customer.email, customer.password);
    });

    await test.step('3) Verify successful registration', async () => {
        expect(await registerSuccessPage.isRegisterSuccessPageExists()).toBeTruthy();
        expect(await registerSuccessPage.getSuccessMessage()).toContain('Your Account Has Been Created!');
    });

    await test.step('4) Log out', async () => {
        await registerSuccessPage.clickContinue();
        await myAccountPage.clickLogout();
        expect(await logoutPage.isLogoutPageExists()).toBeTruthy();
        await logoutPage.clickContinue();
    });

    await test.step('5) Log in again using the newly created credentials', async () => {
        await homePage.clickMyAccount();
        await homePage.clickLogin();
        expect(await loginPage.isLoginPageExists()).toBeTruthy();
        await loginPage.login(customer.email, customer.password);
    });

    await test.step('6) Verify successful authentication', async () => {
        expect(await myAccountPage.isMyAccountPageExists()).toBeTruthy();
    });

    await test.step('7) Search for a known product', async () => {
        await myAccountPage.clickLogo();
        await homePage.searchProduct(productName);
        expect(await searchResultsPage.isSearchResultsPageExists()).toBeTruthy();
        expect(await searchResultsPage.isProductDisplayed(productName)).toBeTruthy();
    });

    await test.step('8) Open the product details page', async () => {
        await searchResultsPage.clickProduct(productName);
        expect(await productPage.isProductPageExists()).toBeTruthy();
        expect(await productPage.getProductName()).toBe(productName);
    });

    await test.step('9) Add the product to the cart', async () => {
        await productPage.setQuantity(productQuantity);
        await productPage.clickAddToCart();
        expect(await productPage.getSuccessMessage()).toContain(productName);
    });

    await test.step('10) Open the shopping cart', async () => {
        await productPage.clickShoppingCart();
        expect(await cartPage.isCartPageExists()).toBeTruthy();
    });

    await test.step('11) Verify the correct product', async () => {
        expect(await cartPage.isProductInCart(productName)).toBeTruthy();
    });

    await test.step('12) Verify the quantity', async () => {
        expect(await cartPage.getQuantity()).toBe(productQuantity);
    });

    await test.step('13) Verify the product price', async () => {
        expect(await cartPage.getUnitPrice()).toBe(totalPrice);
    });

    await test.step('14) Verify the applicable cart total', async () => {
        expect(await cartPage.getCartTotal()).toBe(totalPrice);
    });

    await test.step('15) Verify that the complete journey finishes without errors', async () => {
        expect(await cartPage.isCartPageExists()).toBeTruthy();
    });

    console.log('✅ ✔️ End-to-End Shopping Flow completed successfully!');
});
