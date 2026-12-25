
import { test, expect, BrowserContext } from "@playwright/test";
import { makeUser, TestUser, registerUserViaApi, cleanupUsersViaApi } from "../helpers/user";
import { BookingPage } from "../pages/booking_flow";
import { ProfilePage } from "../pages/profile_page";


test.describe("Каталог: фильтрация участников по доступности и навыкам", () => {

test.setTimeout(60000);

let scenarioContexts: BrowserContext[] = [];
let profileA: ProfilePage;
let profileB: ProfilePage;
let bookingA: BookingPage;
let bookingB: BookingPage;
let userA: TestUser;
let userB: TestUser;
let skillA: string;
let skillB: string;


test.beforeEach(async ({ browser }) => {
const contextA = await browser.newContext();
const contextB = await browser.newContext();
const pageA = await contextA.newPage();
const pageB = await contextB.newPage();
userA =  makeUser ("UserA", Date.now());
userB =  makeUser ("UserB", Date.now());
await registerUserViaApi(contextA.request, userA);
await registerUserViaApi(contextB.request, userB);
profileA = new ProfilePage(pageA);
profileB = new ProfilePage(pageB);
bookingA = new BookingPage(pageA);
bookingB = new BookingPage(pageB);
scenarioContexts = [contextA, contextB];
});

test.afterEach(async () => {
  await cleanupUsersViaApi(scenarioContexts);
  scenarioContexts = [];
});


test ("В каталоге только те, у кого есть свободный слот в будущем", async () => {
  
  await test.step("Слот на завтра виден", async () => {
    skillA = 'Skill_A';
    await profileA.addSlot();
    await profileA.addSkill(skillA);
    await profileB.goto_main();
    await bookingB.findingSlot(skillA);
    await expect(bookingB.personCard.filter({ hasText: userA.name })).toBeVisible();
  });

  await test.step("Бронь слота", async () => {
    await bookingB.openCard(userA.name);
    await bookingB.bookingSlot();
    await bookingB.confirmBooking();
    await expect(bookingB.bookingSuccess).toBeVisible();
  });

  await test.step("Занятый слот не виден", async () => {
    await profileB.goto_main();
    await bookingB.findingSlot(skillA);
    await expect(bookingB.personCard.filter({ hasText: userA.name })).toHaveCount(0);
  });
    
  await test.step("Пользователь отменяет встречу", async () => {
    await bookingA.myBookingList(); 
    await bookingA.cancelBookingButton(userB.name).click();
    await expect(profileB.slotCard).toHaveCount(0);
  });

  await test.step("Освободившийся слот снова виден", async () => {
    await bookingB.findingSlot(skillA);
    await expect(bookingB.personCard.filter({ hasText: userA.name })).toHaveCount(1);
  });

  await test.step("Пользователь удаляет слот", async () => {
    await profileA.goto_slots(); 
    await profileA.slotCardDelete.click();
    await expect(profileA.slotCard).toHaveCount(0);
  });

    await test.step("Удаленный слот не виден", async () => {
      await bookingB.findingSlot(skillA);
      await expect(bookingB.personCard.filter({ hasText: userA.name })).toHaveCount(0);

  });
});

test ("Поиск фильтрует участников по навыкам из раздела «Могу помочь»", async () => {

  await test.step("Пользователь добавляет слот и 2 скилла - «Могу помочь» и «Хочу разобраться»", async () => {
    skillA = 'Skill_A';
    skillB = 'Skill_B';
    await profileA.addSlot();
    await profileA.addSkill(skillA);
    await profileA.addLearnSkill(skillB);
    await expect(profileA.profileSkillItem(skillA)).toBeVisible();
    await expect(profileA.profileSkillItem(skillB)).toBeVisible();
  });
    
  await test.step("Находим слот по «Могу помочь»", async () => {
    await bookingB.findingSlot(skillA);
    await expect(bookingB.personCard.filter({ hasText: userA.name })).toBeVisible({ timeout: 15_000 });
  });

  await test.step("Не находим слот по «Хочу разобраться»", async () => {
    await bookingB.findingSlot(skillB);
    await expect(bookingB.personCard.filter({ hasText: userA.name })).toHaveCount(0, { timeout: 15_000 });
  });
});

test ("По неизвестному навыку выдача пустая", async () => {
    await bookingA.findingSlot('unknown');
    await expect(bookingB.personCard).toHaveCount(0, { timeout: 15_000 });
  });

test ("Пользователь не видит свой свободный слот", async () => {
   await profileA.addSlot();
   await profileA.addSkill(skillA);
   await profileA.goto_main();
   await bookingA.findingSlot(skillA);
   await expect(bookingA.personCard.filter({ hasText: userA.name })).toHaveCount(0);
});

});
