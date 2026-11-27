import { test, expect, type BrowserContext } from "@playwright/test"; 
import { makeUser, registerUserViaApi, deleteUserViaApi } from "../helpers/user";
import { ProfilePage } from "../pages/profile_page";



test.describe("6 независимых тестов на редактирование профиля", ()  => {

let profile: ProfilePage;
let context: BrowserContext;

test.beforeEach(async ({ browser }) => {
context = await browser.newContext();
const page = await context.newPage();
const user =  makeUser ("User", Date.now());
await registerUserViaApi(context.request, user);
profile = new ProfilePage(page);
await page.goto("/pomidorqa/profile");
});

test.afterEach(async () => {
await deleteUserViaApi(context.request);
await context.close();
});


test("Смена имени", async () => {
const newName = 'Elena upd';
await profile.nameChange(newName);
await expect(profile.profileNameInput).toHaveValue(newName); 
});

test("Добавление навыка", async () => {
let skill = 'QA';
await profile.addSkill(skill); 
await expect(profile.profileSkillItem(skill)).toBeVisible();
});

test("Сохранение пустого поля", async () => {
const skillBefore = await profile.skillChip.count();
await profile.saveEmptyField();  
await expect(profile.skillChip).toHaveCount(skillBefore);
});

test("Удаление навыка", async () => {
let skill = 'Test';
await profile.addSkill(skill); 
await profile.profileSkillItem(skill).getByTestId(/ProfileSkill-remove/).click();
await expect(profile.profileSkillItem(skill)).not.toBeVisible();
});

test("Добавление телеграм-аккаунта, часового пояса и тд", async () => {
const telegram = '@oy_oyoy';
const timeZone = 'Asia/Irkutsk';
const bio = 'Я миддл куа, давай поболтаем';

await profile.fillPage(telegram, timeZone, bio);
await expect(profile.telegramInput).toHaveValue(telegram); 
await expect(profile.timeZoneSelect).toHaveValue(timeZone); 
await expect(profile.aboutUserInput).toHaveValue(bio); 
});

test("Добавление и удаление слота", async () => {
await profile.addSlot();
await expect(profile.slotCard).toBeVisible(); 
await profile.page.locator('[data-slot-status="free"]')
      .filter({ hasText: "12:00" })
      .getByRole("button", { name: "Удалить" })
      .click();
    await expect(profile.slotCard).toHaveCount(0);
});

})