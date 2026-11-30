import { Page, Locator } from '@playwright/test';

export class CartPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly productTable: Locator;
    private readonly totalsFooter: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.locator('#content h1');
        this.productTable = page.locator('#content table').first();
        this.totalsFooter = page.locator('#content table tfoot').first();
    }

    /**
     * Verifies the shopping cart page is displayed
     * @returns Promise<boolean> - true if the shopping cart page is displayed
     */
    async isCartPageExists(): Promise<boolean> {
        try {
            const headingText = await this.heading.innerText();
            return headingText.includes('Shopping Cart');
        } catch (error) {
            console.log(`Error checking shopping cart page: ${error}`);
            return false;
        }
    }

    /**
     * Verifies a product with the exact name is present in the cart
     * @param productName - Name of the product to find
     * @returns Promise<boolean> - true if the product is in the cart
     */
    async isProductInCart(productName: string): Promise<boolean> {
        try {
            const productLinks = await this.productTable.locator('tbody tr td a').allInnerTexts();
            return productLinks.some((name) => name.trim() === productName);
        } catch (error) {
            console.log(`Error checking product in cart: ${error}`);
            return false;
        }
    }

    /**
     * Gets the quantity of the first product in the cart
     * @returns Promise<string> - The displayed quantity
     */
    async getQuantity(): Promise<string> {
        return (await this.productTable.locator('tbody tr input[name="quantity"]').first().inputValue()).trim();
    }

    /**
     * Gets the unit price of the first product in the cart
     * @returns Promise<string> - The unit price
     */
    async getUnitPrice(): Promise<string> {
        return (await this.productTable.locator('tbody tr').first().locator('td').nth(3).innerText()).trim();
    }

    /**
     * Gets the cart total from the totals footer
     * @returns Promise<string> - The cart total
     */
    async getCartTotal(): Promise<string> {
        return (await this.totalsFooter.locator('tr').last().locator('td').last().innerText()).trim();
    }
}
