import { Page, Locator } from '@playwright/test';
import { RegisterSuccessPage } from './RegisterSuccessPage';

export class RegisterPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly firstNameInput: Locator;
    private readonly lastNameInput: Locator;
    private readonly emailInput: Locator;
    private readonly passwordInput: Locator;
    private readonly privacyPolicyCheckbox: Locator;
    private readonly continueButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Register Account' });
        this.firstNameInput = page.locator('#input-firstname');
        this.lastNameInput = page.locator('#input-lastname');
        this.emailInput = page.locator('#input-email');
        this.passwordInput = page.locator('#input-password');
        this.privacyPolicyCheckbox = page.locator('input[name="agree"]');
        this.continueButton = page.getByRole('button', { name: 'Continue' });
    }

    /**
     * Verifies the registration page is displayed
     * @returns Promise<boolean> - true if the registration page is displayed
     */
    async isRegisterPageExists(): Promise<boolean> {
        try {
            return await this.heading.isVisible();
        } catch (error) {
            console.log(`Error checking registration page: ${error}`);
            return false;
        }
    }

    /**
     * Completes the customer registration form and submits it
     * @param firstName - Customer first name
     * @param lastName - Customer last name
     * @param email - Customer e-mail address
     * @param password - Customer password
     * @returns Promise<RegisterSuccessPage> - Instance of the registration success page
     */
    async completeRegistration(firstName: string, lastName: string, email: string, password: string): Promise<RegisterSuccessPage> {
        try {
            await this.firstNameInput.fill(firstName);
            await this.lastNameInput.fill(lastName);
            await this.emailInput.fill(email);
            await this.passwordInput.fill(password);
            await this.privacyPolicyCheckbox.check();
            await this.continueButton.click();
            await this.page.getByRole('heading', { name: 'Your Account Has Been Created!' }).waitFor({ state: 'visible' });
            return new RegisterSuccessPage(this.page);
        } catch (error) {
            console.log(`Error during registration: ${error}`);
            throw error;
        }
    }
}
