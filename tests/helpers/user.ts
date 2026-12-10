import { type APIRequestContext, expect, type Page, BrowserContext, Cookie } from "@playwright/test"; 


const testUserUrl = "/api/pomidorqa/test/accounts";

export type TestUser = {
  name: string;
  email: string;
  password: string;
};

export type RegisteredParticipant = {
  id: string;
  name: string;
  email: string;
};

export function makeUser(role: string, runId: number): TestUser {
  return {
    name: `${role} Автотест`,
    email: `${role}-${runId}@example.com`,
    password: "testpass123",
  };
}

export async function registerUser(page: Page, user: TestUser) {
  await page.goto("/pomidorqa/auth/register");
  await page.locator('#pomidorqa-register-name').fill(user.name); 
  await page.locator('#pomidorqa-register-email').fill(user.email);
  await page.locator('#pomidorqa-register-password').fill(user.password);
  await page.getByRole('button', { name: 'Зарегистрироваться' }).click();
  await expect(page).toHaveURL(/\/pomidorqa\/?$/);

}

export async function registerUserViaApi(request: APIRequestContext, user: TestUser): Promise<RegisteredParticipant> {
  const response = await request.post(testUserUrl, {
    data: user,
  });
  if (response.status() !== 201) {
    throw new Error(
      `Регистрация ${user.email} не удалась: ${response.status()} ${await response.text()}`
    );
  }
  return response.json();
}

export async function deleteUserViaApi(request: APIRequestContext, cookies?: Cookie[]): Promise<void> {
  const headers:{ Cookie?: string } = {};
  if (cookies) {
    headers.Cookie = cookies
      .map(cookie => `${cookie.name}=${cookie.value}`)
      .join('; ');
  }
  const response = await request.delete(testUserUrl, { headers });
  if (response.status() !== 200) {
    throw new Error(
      `Удаление аккаунта не удалось: ${response.status()} ${await response.text()}`
    );
  }
}

export async function cleanupUsersViaApi(contexts: BrowserContext[]): Promise<void> {
  const results = await Promise.allSettled(
    contexts.map((context) => deleteUserViaApi(context.request))
  );
  for (const result of results) {
    if (result.status === "rejected") {
      console.warn("Не удалось удалить тестового участника:", result.reason);
    }
  }
  await Promise.all(contexts.map((context) => context.close()));
}