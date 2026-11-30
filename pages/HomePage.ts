import { Page, Locator } from '@playwright/test';
import { RegisterPage } from './RegisterPage';
import { LoginPage } from './LoginPage';
import { LogoutPage } from './LogoutPage';
import { SearchResultsPage } from './SearchResultsPage';
import { CartPage } from './CartPage';

export class HomePage {
    private readonly page: Page;

    // Locators
    private readonly logo: Locator;
    private readonly myAccountToggle: Locator;
    private readonly registerLink: Locator;
    private readonly loginLink: Locator;
    private readonly logoutLink: Locator;
    private readonly shoppingCartLink: Locator;
    private readonly searchInput: Locator;
    private readonly searchButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.logo = page.locator('#logo a');
        this.myAccountToggle = page.locator('#top').getByRole('button', { name: /My Account/ });
        this.registerLink = page.locator('#top').getByRole('link', { name: 'Register', exact: true });
        this.loginLink = page.locator('#top').getByRole('link', { name: 'Login', exact: true });
        this.logoutLink = page.locator('#top').getByRole('link', { name: 'Logout', exact: true });
        this.shoppingCartLink = page.locator('#top').getByRole('link', { name: 'Shopping Cart', exact: true });
        this.searchInput = page.getByPlaceholder('Search');
        this.searchButton = page.locator('form:has(input[name="search"]) button[type="submit"]');
    }

    /**
     * Verifies the home page is displayed
     * @returns Promise<boolean> - true if the home page is displayed
     */
    async isHomePageExists(): Promise<boolean> {
        try {
            return await this.logo.isVisible();
        } catch (error) {
            console.log(`Error checking home page: ${error}`);
            return false;
        }
    }

    /**
     * Clicks the My Account toggle to open its dropdown
     */
    async clickMyAccount(): Promise<void> {
        await this.myAccountToggle.click();
    }

    /**
     * Clicks the Register link in the My Account dropdown
     * @returns Promise<RegisterPage> - Instance of the registration page
     */
    async clickRegister(): Promise<RegisterPage> {
        await this.registerLink.click();
        return new RegisterPage(this.page);
    }

    /**
     * Clicks the Login link in the My Account dropdown
     * @returns Promise<LoginPage> - Instance of the login page
     */
    async clickLogin(): Promise<LoginPage> {
        await this.loginLink.click();
        return new LoginPage(this.page);
    }

    /**
     * Opens the My Account dropdown and clicks the Logout link
     * @returns Promise<LogoutPage> - Instance of the logout page
     */
    async clickLogout(): Promise<LogoutPage> {
        await this.myAccountToggle.click();
        await this.logoutLink.click();
        return new LogoutPage(this.page);
    }

    /**
     * Clicks the Shopping Cart link in the header
     * @returns Promise<CartPage> - Instance of the shopping cart page
     */
    async clickShoppingCart(): Promise<CartPage> {
        await this.shoppingCartLink.click();
        return new CartPage(this.page);
    }

    /**
     * Searches for a product using the header search field
     * @param productName - Name of the product to search for
     * @returns Promise<SearchResultsPage> - Instance of the search results page
     */
    async searchProduct(productName: string): Promise<SearchResultsPage> {
        await this.searchInput.fill(productName);
        await this.searchButton.click();
        return new SearchResultsPage(this.page);
    }
}
