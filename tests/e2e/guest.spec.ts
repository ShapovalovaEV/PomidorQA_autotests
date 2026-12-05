
import { test, expect, BrowserContext } from "@playwright/test";
import { makeUser, registerUserViaApi, deleteUserViaApi } from "../helpers/user";
import { BookingPage } from "../pages/booking_flow";
import { ProfilePage } from "../pages/profile_page";

let hostContext: BrowserContext;
let guestContext: BrowserContext;

test.afterEach(async () => {
  await deleteUserViaApi(hostContext.request);
  await hostContext.close();
  await guestContext.close();
});


test("Гостевой доступ без регистрации - просмотр каталога, страницы участника, ошибка при бронировании слота", async ({ browser }) =>{ 


test.setTimeout(40000);

  hostContext = await browser.newContext();
  guestContext = await browser.newContext();
  const hostPage = await hostContext.newPage();
  const guestPage = await guestContext.newPage();
  const host =  makeUser ("Host", Date.now());
  await registerUserViaApi(hostContext.request, host);
  const profileHost = new ProfilePage(hostPage);
  const runId = Date.now();
  const skillTag = `Playwright-demo-${runId}`
  await profileHost.addSkill(skillTag);
  await profileHost.addSlot();
  const bookingGuest = new BookingPage(guestPage);

await test.step("Гость: открывает каталог и находит хоста по навыку", async () => {
  await bookingGuest.findingSlot(skillTag);
  await expect(bookingGuest.personCard.filter({ hasText: host.name })).toBeVisible();
  });
  
await test.step("Гость открывает страницу хоста", async () => {
  await bookingGuest.openCard(host.name);
  await expect(bookingGuest.personCardName.filter({ hasText: host.name })).toBeVisible(); 
  });

await test.step("Гость видит свободный слот", async () => {
  await expect(bookingGuest.dayChip).toBeVisible();;
});

await test.step("При попрытке бронировании отображается ошибка", async () => {
  await bookingGuest.bookingSlot();
  await bookingGuest.confirmBooking();
  await expect(bookingGuest.bookingGuestError).toBeVisible();
  });


  await test.step("Приватные страницы гостю недоступны", async () => {
    const privateURL = ["/pomidorqa/profile", "/pomidorqa/profile/slots", "/pomidorqa/bookings"];
    for (const url of privateURL) {
    await guestPage.goto(url);
    await expect(guestPage).toHaveURL(/\/pomidorqa\/auth\/login\/?$/);
    }
    });

});
