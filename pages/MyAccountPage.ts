import { Page, Locator } from '@playwright/test';
import { LogoutPage } from './LogoutPage';
import { HomePage } from './HomePage';

export class MyAccountPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly logo: Locator;
    private readonly myAccountToggle: Locator;
    private readonly logoutLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'My Account' });
        this.logo = page.locator('#logo a');
        this.myAccountToggle = page.locator('#top').getByRole('button', { name: /My Account/ });
        this.logoutLink = page.locator('#top').getByRole('link', { name: 'Logout', exact: true });
    }

    /**
     * Verifies the My Account page is displayed
     * @returns Promise<boolean> - true if the My Account page is displayed
     */
    async isMyAccountPageExists(): Promise<boolean> {
        try {
            return await this.heading.isVisible();
        } catch (error) {
            console.log(`Error checking My Account page: ${error}`);
            return false;
        }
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
     * Clicks the store logo to return to the home page
     * @returns Promise<HomePage> - Instance of the home page
     */
    async clickLogo(): Promise<HomePage> {
        await this.logo.click();
        return new HomePage(this.page);
    }
}
