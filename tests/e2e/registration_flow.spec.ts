import { test, expect, BrowserContext, Cookie } from '@playwright/test';

import { makeUser, deleteUserViaApi } from '../helpers/user';
import { RegistrationPage } from '../pages/registration_page';
import { ProfilePage } from '../pages/profile_page';

let context: BrowserContext;
let cookies: Cookie [];

test.afterEach(async ({ request }) => {
  await deleteUserViaApi(request, cookies);
  await context.close();
});

test("Регистрация пользователя и вход", async ({ browser }) => {

  context = await browser.newContext();
  const page = await context.newPage();
  const user = makeUser("User", Date.now());
  const profile = new ProfilePage(page);
  const registration = new RegistrationPage(page);
  await registration.goto();

  await test.step ("Успешная регистрация, соханяем куки", async () => {
    await registration.fillRegistrationForm(user);
    await registration.submitButton.click();
    await expect(registration.logoutButton).toBeVisible();
    cookies = await context.cookies();
  });

  await test.step("Имя как при регистрации, дефолтная тайм-зона в профиле", async () => {
    await profile.goto();
    await expect(profile.profileNameInput).toHaveValue(user.name);
    await expect(profile.timeZoneSelect).toHaveValue('Europe/Moscow');
  });

  await test.step("Сессия сохраняется при перезагрузке", async () => {
    await page.reload();
    await expect(page).toHaveURL('/pomidorqa/profile');
    await expect(registration.logoutButton).toBeVisible();
});
      
  await test.step("После выхода сессия закрыта", async () => {
    await registration.logoutButton.click();
    await expect(registration.loginButton).toBeVisible();
});

  await test.step("Приватные страницы не доступны после выхода", async () => {
    await profile.goto();
    await expect(page).toHaveURL(/\/pomidorqa\/auth\/login\/?$/);
});


});
