import { Page, Locator } from '@playwright/test';
import { HomePage } from './HomePage';

export class LogoutPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly continueLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Account Logout' });
        this.continueLink = page.locator('#content').getByRole('link', { name: 'Continue', exact: true });
    }

    /**
     * Verifies the logout page is displayed
     * @returns Promise<boolean> - true if the logout page is displayed
     */
    async isLogoutPageExists(): Promise<boolean> {
        try {
            return await this.heading.isVisible();
        } catch (error) {
            console.log(`Error checking logout page: ${error}`);
            return false;
        }
    }

    /**
     * Clicks the Continue link after logout
     * @returns Promise<HomePage> - Instance of the home page
     */
    async clickContinue(): Promise<HomePage> {
        await this.continueLink.click();
        return new HomePage(this.page);
    }
}
