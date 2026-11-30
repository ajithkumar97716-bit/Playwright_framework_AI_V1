import { Page, Locator } from '@playwright/test';
import { AdminDashboardPage } from './AdminDashboardPage';

export class AdminLoginPage {
    private readonly page: Page;

    // Locators
    private readonly usernameInput: Locator;
    private readonly passwordInput: Locator;
    private readonly loginButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.usernameInput = page.locator('#input-username');
        this.passwordInput = page.locator('#input-password');
        this.loginButton = page.getByRole('button', { name: 'Login' });
    }

    /**
     * Verifies the admin login page is displayed
     * @returns Promise<boolean> - true if the login form is displayed
     */
    async isAdminLoginPageExists(): Promise<boolean> {
        try {
            return await this.usernameInput.isVisible();
        } catch (error) {
            console.log(`Error checking admin login page: ${error}`);
            return false;
        }
    }

    /**
     * Logs in to the OpenCart admin portal
     * @param username - Administrator username
     * @param password - Administrator password
     * @returns Promise<AdminDashboardPage> - Instance of the admin dashboard page
     */
    async login(username: string, password: string): Promise<AdminDashboardPage> {
        try {
            await this.usernameInput.fill(username);
            await this.passwordInput.fill(password);
            await this.loginButton.click();
            await this.page.waitForURL(/route=common\/dashboard/, { timeout: 15000 });
            return new AdminDashboardPage(this.page);
        } catch (error) {
            console.log(`Error during admin login: ${error}`);
            throw error;
        }
    }
}
