import { Page, Locator } from '@playwright/test';
import { ProductPage } from './ProductPage';

export class SearchResultsPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: /Search -/ });
    }

    /**
     * Verifies the search results page is displayed
     * @returns Promise<boolean> - true if the search results page is displayed
     */
    async isSearchResultsPageExists(): Promise<boolean> {
        try {
            return await this.heading.isVisible();
        } catch (error) {
            console.log(`Error checking search results page: ${error}`);
            return false;
        }
    }

    /**
     * Verifies a product with the exact name appears in the search results
     * @param productName - Name of the product to find
     * @returns Promise<boolean> - true if the product is displayed
     */
    async isProductDisplayed(productName: string): Promise<boolean> {
        try {
            const productLink = this.page.locator('.product-thumb h4').getByRole('link', { name: productName, exact: true });
            return (await productLink.count()) > 0;
        } catch (error) {
            console.log(`Error checking product in search results: ${error}`);
            return false;
        }
    }

    /**
     * Opens the details page of the product with the exact name
     * @param productName - Name of the product to open
     * @returns Promise<ProductPage> - Instance of the product details page
     */
    async clickProduct(productName: string): Promise<ProductPage> {
        const productLink = this.page.locator('.product-thumb h4').getByRole('link', { name: productName, exact: true });
        await productLink.click();
        return new ProductPage(this.page);
    }
}
