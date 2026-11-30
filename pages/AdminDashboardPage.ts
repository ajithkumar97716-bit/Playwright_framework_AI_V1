import { Page, Locator } from '@playwright/test';
import { AdminCustomerListPage } from './AdminCustomerListPage';

export class AdminDashboardPage {
    private readonly page: Page;

    // Locators
    private readonly menu: Locator;
    private readonly heading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.menu = page.locator('#menu');
        this.heading = page.locator('.page-header h1');
    }

    /**
     * Verifies the admin dashboard is displayed
     * @returns Promise<boolean> - true if the dashboard menu is displayed
     */
    async isDashboardExists(): Promise<boolean> {
        try {
            return await this.menu.isVisible();
        } catch (error) {
            console.log(`Error checking admin dashboard: ${error}`);
            return false;
        }
    }

    /**
     * Opens the Customers list section using the current admin session token
     * @returns Promise<AdminCustomerListPage> - Instance of the customer list page
     */
    async openCustomers(): Promise<AdminCustomerListPage> {
        try {
            const currentUrl = this.page.url();
            const tokenMatch = currentUrl.match(/user_token=([a-zA-Z0-9]+)/);
            const userToken = tokenMatch ? tokenMatch[1] : '';
            const baseUrl = currentUrl.split('index.php')[0];

            await this.page.goto(`${baseUrl}index.php?route=customer/customer&user_token=${userToken}`);
            return new AdminCustomerListPage(this.page);
        } catch (error) {
            console.log(`Error opening customers section: ${error}`);
            throw error;
        }
    }
}
