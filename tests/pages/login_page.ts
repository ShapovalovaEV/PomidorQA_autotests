import { type Page, type Locator } from "@playwright/test"; 
import { TestUser } from "../helpers/user";


export class LoginPage { 

  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly logoutButton: Locator;
  readonly loginError: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator('#pomidorqa-login-email');
    this.passwordInput = page.locator('#pomidorqa-login-password');
    this.loginButton = page.getByRole('button', { name: 'Войти' });
    this.logoutButton = page.getByTestId('PomidorqaHeader-logout-button');
    this.loginError = page.getByRole('alert').filter({ hasText: 'Неверный email или пароль'});
  }

  async goto() {
    await this.page.goto('/pomidorqa/auth/login');
  }

}

