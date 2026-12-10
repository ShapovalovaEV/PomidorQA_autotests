import { type Page, type Locator } from "@playwright/test"; 
import { TestUser } from "../helpers/user";


export class RegistrationPage { 

  readonly page: Page;
  readonly usernameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly logoutButton: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator('#pomidorqa-register-name');
    this.emailInput = page.locator('#pomidorqa-register-email');
    this.passwordInput = page.locator('#pomidorqa-register-password');
    this.submitButton = page.getByRole('button', { name: 'Зарегистрироваться'} );
    this.logoutButton = page.getByTestId('PomidorqaHeader-logout-button');
    this.loginButton = page.getByTestId('PomidorqaHeader-login-link');
  }

  async goto() {
    await this.page.goto('/pomidorqa/auth/register');
  }

  async fillRegistrationForm(user: TestUser) {
    await this.usernameInput.fill(user.name);
    await this.emailInput.fill(user.email);
    await this.passwordInput.fill(user.password);
  }

}

