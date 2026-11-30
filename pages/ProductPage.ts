import { Page, Locator } from '@playwright/test';
import { CartPage } from './CartPage';

export class ProductPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly price: Locator;
    private readonly quantityInput: Locator;
    private readonly addToCartButton: Locator;
    private readonly successAlert: Locator;
    private readonly shoppingCartLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.locator('#content h1');
        this.price = page.locator('#content .list-unstyled h2').first();
        this.quantityInput = page.locator('#input-quantity');
        this.addToCartButton = page.locator('#button-cart');
        this.successAlert = page.locator('.alert-success').first();
        this.shoppingCartLink = page.locator('#top').getByRole('link', { name: 'Shopping Cart', exact: true });
    }

    /**
     * Verifies the product details page is displayed
     * @returns Promise<boolean> - true if the product details page is displayed
     */
    async isProductPageExists(): Promise<boolean> {
        try {
            return await this.addToCartButton.isVisible();
        } catch (error) {
            console.log(`Error checking product page: ${error}`);
            return false;
        }
    }

    /**
     * Gets the product name shown on the details page
     * @returns Promise<string> - The product name
     */
    async getProductName(): Promise<string> {
        return (await this.heading.innerText()).trim();
    }

    /**
     * Gets the product price shown on the details page
     * @returns Promise<string> - The product price
     */
    async getProductPrice(): Promise<string> {
        return (await this.price.innerText()).trim();
    }

    /**
     * Sets the product quantity
     * @param quantity - Quantity to enter
     */
    async setQuantity(quantity: string): Promise<void> {
        await this.quantityInput.fill(quantity);
    }

    /**
     * Clicks the Add to Cart button
     */
    async clickAddToCart(): Promise<void> {
        await this.addToCartButton.click();
    }

    /**
     * Gets the add-to-cart success confirmation message
     * @returns Promise<string> - The confirmation message text
     */
    async getSuccessMessage(): Promise<string> {
        return (await this.successAlert.innerText()).trim();
    }

    /**
     * Clicks the Shopping Cart link in the header
     * @returns Promise<CartPage> - Instance of the shopping cart page
     */
    async clickShoppingCart(): Promise<CartPage> {
        await this.shoppingCartLink.click();
        return new CartPage(this.page);
    }
}
