import { test, expect, BrowserContext } from "@playwright/test"; 
import { makeUser, registerUserViaApi, cleanupUsersViaApi } from "../helpers/user";
import { BookingPage } from "../pages/booking_flow";
import { ProfilePage } from "../pages/profile_page";

let scenarioContexts: BrowserContext[] = [];


test.afterEach(async () => {
  await cleanupUsersViaApi(scenarioContexts);
  scenarioContexts = []; 
  });

test ("Гонка за слотом", async ({ browser }) => {

test.setTimeout(60000);

const runId = Date.now();
const skillTag = `Playwright-demo-${runId}`; 
const host = makeUser("Host", runId); 
const guest = makeUser("Guest", runId); 
const guest2 = makeUser("Guest2", runId); 

const hostContext = await browser.newContext(); 
const guestContext = await browser.newContext(); 
const guest2Context = await browser.newContext();
scenarioContexts = [hostContext, guestContext, guest2Context];
const hostPage = await hostContext.newPage(); 
const guestPage = await guestContext.newPage(); 
const guest2Page = await guest2Context.newPage();


const bookingHost = new BookingPage(hostPage);
const bookingGuest = new BookingPage(guestPage);
const bookingGuest2 = new BookingPage(guest2Page);
const profileHost = new ProfilePage(hostPage);

await test.step("Регистрация в PomidorQA", async () => {
  await registerUserViaApi(hostContext.request, host);
  await registerUserViaApi(guestContext.request, guest);
  await registerUserViaApi(guest2Context.request, guest2);
});

await test.step("Хост: добавляет навык «могу помочь» в профиле", async () => {
  await profileHost.addSkill(skillTag);
  await expect(bookingHost.profileSkillList).toContainText(skillTag); 
});

await test.step("Хост: добавляет свободный слот на завтра", async () => {
  await profileHost.addSlot();
  await expect(bookingHost.slotCard).toBeVisible(); 
});

await test.step("Гость: ищет хоста в каталоге по навыку", async () => {
  await bookingGuest.findingSlot(skillTag);
  await expect(bookingGuest.personCard.filter({ hasText: host.name })).toBeVisible();
});

await test.step("Гость 2: ищет хоста в каталоге по навыку", async () => {
  await bookingGuest2.findingSlot(skillTag);
  await expect(bookingGuest2.personCard.filter({ hasText: host.name })).toBeVisible();
});

await test.step("Гость: открывает карточку хоста", async () => {
  await bookingGuest.openCard(host.name);
  await expect(bookingGuest.personCardName.filter({ hasText: host.name })).toBeVisible(); 
});

await test.step("Гость2: открывает карточку хоста", async () => {
  await bookingGuest2.openCard(host.name);
  await expect(bookingGuest2.personCardName.filter({ hasText: host.name })).toBeVisible(); 
});

await test.step("Гость: кликает по дню и времени в календаре слотов", async () => {
  await expect(bookingGuest.dayChip).toBeVisible();
  await bookingGuest.bookingSlot(); 
});

await test.step("Гость2: кликает по дню и времени в календаре слотов", async () => {
  await expect(bookingGuest2.dayChip).toBeVisible();
  await bookingGuest2.bookingSlot(); 
});

await test.step("Гость: подтверждает бронирование в модалке", async () => { 
  await bookingGuest.confirmBooking(); 
  await expect(bookingGuest.bookingSuccess.or(bookingGuest.bookingError)).toBeVisible({ timeout: 15_000 }); 
  if (await bookingGuest.bookingError.isVisible().catch(() => false)) { 
    throw new Error(`Бронирование не удалось: ${await bookingGuest.bookingError.textContent()}`); 
  }
});

await test.step("Гость 2: видит ошибку в модалке подтверждения бронирования", async () => { 
  await bookingGuest2.confirmBooking(); 
  await expect(bookingGuest2.bookingSuccess.or(bookingGuest2.bookingError)).toBeVisible({ timeout: 15_000 }); 
  if (await bookingGuest2.bookingSuccess.isVisible().catch(() => false)) { 
    throw new Error(`Слот должен был быть занят, но бронирование прошло успешно`); 
  }
  await expect(bookingGuest2.bookingError).toBeVisible();
});

await test.step("Гость: видит бронирование в разделе «Мои встречи»", async () => { 
  await expect(async () => { 
    await bookingGuest.myBookingList(); 
    await expect(bookingGuest.bookingCard).toContainText(host.name);
  }).toPass({ timeout: 10_000 }); 
});

await test.step("Хост: тоже видит это бронирование в своих «Мои встречи»", async () => { 
  await expect(async () => { 
    await bookingHost.myBookingList(); 
   await expect(bookingHost.bookingCard).toContainText(guest.name);
  }).toPass({ timeout: 10_000 }); 
});

});