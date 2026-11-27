import { test, expect, type BrowserContext } from "@playwright/test"; 
import { makeUser, registerUserViaApi, cleanupUsersViaApi } from "../helpers/user";
import { BookingPage } from "../pages/booking_flow";
import { ProfilePage } from "../pages/profile_page";

test.setTimeout(60000);

let scenarioContexts: BrowserContext[] = [];

test.afterEach(async () => {
  await cleanupUsersViaApi(scenarioContexts);
  scenarioContexts = []; 
  });


test ("Отмена бронирование", async ({ browser }) => {


const runId = Date.now();
const skillTag = `Playwright-demo-${runId}`; 
const host = makeUser("Host", runId); 
const guest = makeUser("Guest", runId); 

const hostContext = await browser.newContext(); 
const guestContext = await browser.newContext(); 
const hostPage = await hostContext.newPage(); 
const guestPage = await guestContext.newPage();
scenarioContexts = [hostContext, guestContext];


const bookingHost = new BookingPage(hostPage);
const bookingGuest = new BookingPage(guestPage);
const profileHost = new ProfilePage(hostPage);


await test.step("Регистрация в PomidorQA", async () => {
  await registerUserViaApi(hostContext.request, host);
  await registerUserViaApi(guestContext.request, guest);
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
  await expect(bookingGuest.personCard.filter({ hasText: host.name })).toBeVisible({ timeout: 15_000 });
});

await test.step("Гость: открывает карточку хоста", async () => {
  await bookingGuest.openCard(host.name);
  await expect(bookingGuest.personCardName.filter({ hasText: host.name })).toBeVisible(); 
});

await test.step("Гость: бронирует слот у хоста", async () => {
    await expect(bookingGuest.dayChip).toBeVisible();
    await bookingGuest.bookingSlot();
    await bookingGuest.confirmBooking()
    await expect(bookingGuest.bookingSuccess).toBeVisible();
});

await test.step("Гость: видит бронирование в разделе «Мои встречи»", async () => { 
    await expect(async () => { 
    await bookingGuest.myBookingList(); 
    await expect(bookingGuest.bookingCard).toContainText(host.name);
  }).toPass({ timeout: 10_000 }); 
});

await test.step("Гость отменяет бронь, встреча в блоке Прошедшие и отмененные", async () => {
  await bookingGuest.cancelBookingButton(host.name).click();
  await expect(bookingGuest.bookingCard).not.toContainText(host.name);
  await expect(bookingGuest.cancelBookingCard).toContainText(host.name);
});

await test.step("У хоста встреча в блоке Прошедшие и отмененные", async () => {
  await bookingHost.myBookingList(); 
  await expect(bookingHost.bookingCard).not.toContainText(guest.name);
  await expect(bookingHost.cancelBookingCard).toContainText(guest.name);
});

});