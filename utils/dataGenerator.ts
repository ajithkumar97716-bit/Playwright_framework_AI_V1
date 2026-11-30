import { faker } from '@faker-js/faker';

export class RandomDataUtil {
  // =========================
  // Person
  // =========================

  static getFirstName(): string {
    return faker.person.firstName();
  }

  static getLastName(): string {
    return faker.person.lastName();
  }

  static getFullName(): string {
    return faker.person.fullName();
  }

  static getEmail(): string {
    return faker.internet.email().toLowerCase();
  }

  static getPhoneNumber(): string {
    return faker.phone.number();
  }

  static getUsername(): string {
    return faker.internet.username();
  }

  static getPassword(length: number = 10): string {
    return faker.internet.password({ length });
  }

  static getCountry(): string {
    return faker.location.country();
  }

  static getState(): string {
    return faker.location.state();
  }

  static getCity(): string {
    return faker.location.city();
  }

  static getStreet(): string {
    return faker.location.street();
  }

  static getStreetAddress(): string {
    return faker.location.streetAddress();
  }

  static getZipCode(): string {
    return faker.location.zipCode();
  }

  static getLatitude(): string {
    return faker.location.latitude().toString();
  }

  static getLongitude(): string {
    return faker.location.longitude().toString();
  }

  // =========================
  // Date & Time
  // =========================

  private static formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  static getCurrentDate(): string {
    return this.formatDate(new Date());
  }

  static getRecentDate(days: number = 10): string {
    return this.formatDate(faker.date.recent({ days }));
  }

  static getFutureDate(years: number = 1): string {
    return this.formatDate(faker.date.future({ years }));
  }

  static getPastDate(years: number = 1): string {
    return this.formatDate(faker.date.past({ years }));
  }

  // =========================
  // Commerce
  // =========================

  static getProductName(): string {
    return faker.commerce.productName();
  }

  static getProductDescription(): string {
    return faker.commerce.productDescription();
  }

  static getProductPrice(): string {
    return faker.commerce.price({ min: 1, max: 500, dec: 2 });
  }

  static getDepartment(): string {
    return faker.commerce.department();
  }

  static getImageUrl(): string {
    return faker.image.url();
  }

  static getNumber(): number {
    return faker.number.int({ min: 1, max: 999 });
  }

  // =========================
  // API Payload Generators
  // =========================

  static generateInvalidLoginPayload() {
    return {
      username: this.getUsername(),
      password: this.getPassword(),
    };
  }

  static generateProductPayload() {
    return {
      title: this.getProductName(),
      price: Number(this.getProductPrice()),
      description: this.getProductDescription(),
      image: this.getImageUrl(),
      category: this.getDepartment().toLowerCase(),
    };
  }

  static generateUpdatedProductPayload() {
    return {
      title: `Updated ${this.getProductName()}`,
      price: Number(this.getProductPrice()),
      description: this.getProductDescription(),
      image: this.getImageUrl(),
      category: this.getDepartment().toLowerCase(),
    };
  }

  static generateUserPayload() {
    return {
      email: this.getEmail(),
      username: this.getUsername(),
      password: this.getPassword(),
      name: {
        firstname: this.getFirstName(),
        lastname: this.getLastName(),
      },
      address: {
        city: this.getCity(),
        street: this.getStreet(),
        number: this.getNumber(),
        zipcode: this.getZipCode(),
        geolocation: {
          lat: this.getLatitude(),
          long: this.getLongitude(),
        },
      },
      phone: this.getPhoneNumber(),
    };
  }

  static generateUserUpdatePayload() {
    return {
      email: this.getEmail(),
      username: `updated-${this.getUsername()}`,
      password: this.getPassword(),
      name: {
        firstname: this.getFirstName(),
        lastname: this.getLastName(),
      },
      address: {
        city: this.getCity(),
        street: this.getStreet(),
        number: this.getNumber(),
        zipcode: this.getZipCode(),
        geolocation: {
          lat: this.getLatitude(),
          long: this.getLongitude(),
        },
      },
      phone: this.getPhoneNumber(),
    };
  }

  static generateCartPayload(userId: number) {
    return {
      userId,
      date: this.getCurrentDate(),
      products: [
        {
          productId: this.getNumber(),
          quantity: this.getNumber(),
        },
      ],
    };
  }

  static generateUpdatedCartPayload(userId: number) {
    return {
      userId,
      date: this.getCurrentDate(),
      products: [
        {
          productId: this.getNumber(),
          quantity: this.getNumber(),
        },
      ],
    };
  }
}