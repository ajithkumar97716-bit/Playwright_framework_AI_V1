import { Page, Locator } from '@playwright/test';

export class AdminCustomerFormPage {
    private readonly page: Page;

    // Locators
    private readonly firstNameInput: Locator;
    private readonly lastNameInput: Locator;
    private readonly emailInput: Locator;
    private readonly statusCheckbox: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.firstNameInput = page.locator('#input-firstname');
        this.lastNameInput = page.locator('#input-lastname');
        this.emailInput = page.locator('#input-email');
        this.statusCheckbox = page.locator('#input-status');
    }

    /**
     * Verifies the customer edit form is displayed
     * @returns Promise<boolean> - true if the first name field is displayed
     */
    async isCustomerFormExists(): Promise<boolean> {
        try {
            return await this.firstNameInput.isVisible();
        } catch (error) {
            console.log(`Error checking customer form: ${error}`);
            return false;
        }
    }

    /**
     * Gets the customer first name from the form
     * @returns Promise<string> - The first name value
     */
    async getFirstName(): Promise<string> {
        return (await this.firstNameInput.inputValue()).trim();
    }

    /**
     * Gets the customer last name from the form
     * @returns Promise<string> - The last name value
     */
    async getLastName(): Promise<string> {
        return (await this.lastNameInput.inputValue()).trim();
    }

    /**
     * Gets the customer e-mail address from the form
     * @returns Promise<string> - The e-mail value
     */
    async getEmail(): Promise<string> {
        return (await this.emailInput.inputValue()).trim();
    }

    /**
     * Verifies whether the customer status is enabled
     * @returns Promise<boolean> - true if the customer status checkbox is checked
     */
    async isStatusEnabled(): Promise<boolean> {
        return await this.statusCheckbox.isChecked();
    }
}
