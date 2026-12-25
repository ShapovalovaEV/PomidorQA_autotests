import { test, expect, BrowserContext } from '@playwright/test';

import { makeUser, registerUserViaApi, deleteUserViaApi } from '../helpers/user';
import { LoginPage } from '../pages/login_page';

let context: BrowserContext;

test.afterEach(async () => {
  await deleteUserViaApi(context.request);
  await context.close();
});

test("Ошибка входа одинаковая, без уточнения причины", async ({ browser }) => {

  context = await browser.newContext();
  const page = await context.newPage();
  const user = makeUser("User", Date.now());
  await registerUserViaApi(context.request, user);
  const login = new LoginPage(page);
  await login.goto();
  await login.logoutButton.click();
  await login.goto();

  await test.step ("Ввод невалидного пароля", async () => {
    await login.emailInput.fill(user.email);
    await login.passwordInput.fill('invalid_password');
    await login.loginButton.click();
    await expect(login.loginError).toBeVisible();
  });

  await test.step ("Ввод невалидного email", async () => {
    await page.reload();
    await login.emailInput.fill(user.email + '123');
    await login.passwordInput.fill(user.password);
    await login.loginButton.click();
    await expect(login.loginError).toBeVisible();
  });

  await test.step("Email - обязательное поле", async () => {
    await page.reload();
    await login.emailInput.fill(user.email);
    await login.loginButton.click();
    await expect(login.loginButtonHeader).toBeVisible();
  });

  await test.step("Пароль - обязательное поле", async () => {
    await page.reload();
    await login.passwordInput.fill(user.password);
    await login.loginButton.click();
    await expect(login.loginButtonHeader).toBeVisible();
  });
      
  await test.step("Успешный вход", async () => {
    await page.reload();
    await login.emailInput.fill(user.email);
    await login.passwordInput.fill(user.password);
    await login.loginButton.click();
    await expect(login.logoutButton).toBeVisible();
});

});
