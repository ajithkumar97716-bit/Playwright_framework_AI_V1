import { Page, Locator } from '@playwright/test';
import { MyAccountPage } from './MyAccountPage';

export class RegisterSuccessPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly continueLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Your Account Has Been Created!' });
        this.continueLink = page.locator('#content').getByRole('link', { name: 'Continue', exact: true });
    }

    /**
     * Verifies the registration success page is displayed
     * @returns Promise<boolean> - true if the success page is displayed
     */
    async isRegisterSuccessPageExists(): Promise<boolean> {
        try {
            return await this.heading.isVisible();
        } catch (error) {
            console.log(`Error checking registration success page: ${error}`);
            return false;
        }
    }

    /**
     * Gets the registration success message
     * @returns Promise<string> - The success heading text
     */
    async getSuccessMessage(): Promise<string> {
        return (await this.heading.innerText()).trim();
    }

    /**
     * Clicks the Continue link after successful registration
     * @returns Promise<MyAccountPage> - Instance of the My Account page
     */
    async clickContinue(): Promise<MyAccountPage> {
        await this.continueLink.click();
        return new MyAccountPage(this.page);
    }
}
