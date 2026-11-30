import { Page, Locator } from '@playwright/test';
import { AdminCustomerFormPage } from './AdminCustomerFormPage';

export class AdminCustomerListPage {
    private readonly page: Page;

    // Locators
    private readonly emailFilterInput: Locator;
    private readonly filterButton: Locator;
    private readonly customerTableBody: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.emailFilterInput = page.locator('#filter-customer #input-email');
        this.filterButton = page.locator('#button-filter');
        this.customerTableBody = page.locator('#customer table tbody');
    }

    /**
     * Filters the customer list by e-mail address and waits for the results
     * @param email - Customer e-mail address to search for
     */
    async filterByEmail(email: string): Promise<void> {
        await this.emailFilterInput.fill(email);
        await this.filterButton.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    /**
     * Verifies that a customer row with the given e-mail is displayed
     * @param email - Customer e-mail address to verify
     * @returns Promise<boolean> - true if the customer row is displayed
     */
    async isCustomerDisplayed(email: string): Promise<boolean> {
        try {
            const row = this.customerTableBody.locator('tr', { hasText: email });
            await row.first().waitFor({ state: 'visible', timeout: 10000 });
            return await row.first().isVisible();
        } catch (error) {
            console.log(`Error checking customer row: ${error}`);
            return false;
        }
    }

    /**
     * Opens the customer record matching the given e-mail address
     * @param email - Customer e-mail address of the record to open
     * @returns Promise<AdminCustomerFormPage> - Instance of the customer form page
     */
    async openCustomer(email: string): Promise<AdminCustomerFormPage> {
        const row = this.customerTableBody.locator('tr', { hasText: email }).first();
        await row.locator('a[title="Edit"]').click();
        await this.page.waitForLoadState('domcontentloaded');
        return new AdminCustomerFormPage(this.page);
    }
}
