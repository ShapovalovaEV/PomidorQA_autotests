import { type Page, type Locator } from "@playwright/test";
import { error } from "node:console";

export class BookingPage {

  readonly page: Page;
  readonly skillFilterInput: Locator;
  readonly skillSearchButton: Locator;
  readonly personCard: Locator;
  readonly personCardName: Locator;
  readonly dayChip: Locator;
  readonly slotDay: Locator;
  readonly slotTime: Locator;
  readonly slotCard: Locator;
  readonly confirmationModal: Locator;
  readonly confirmationButton: Locator;
  readonly bookingSuccess: Locator;
  readonly bookingError: Locator;
  readonly bookingCard: Locator;
  readonly profileSkillList: Locator;
  readonly cancelBookingCard: Locator;

  constructor(page: Page) {

  this.page = page;  
  this.skillFilterInput = page.locator('#pomidorqa-catalog-skill-filter');
  this.skillSearchButton = page.getByRole('button', { name: 'Найти'} ); 
  this.personCard = page.getByTestId("person-card");
  this.personCardName = page.getByRole('heading').first();
  this.dayChip = page.getByLabel('Дни со слотами'); 
  this.slotDay = page.getByLabel('Дни со слотами').getByRole('button');
  this.slotTime = page.getByLabel('Время слотов').getByRole('button');
  this.confirmationModal = page.getByRole('dialog').filter({ hasText: 'Подтвердить бронирование' });
  this.confirmationButton = page.getByRole('button', { name: 'Подтвердить'} );
  this.bookingSuccess = page.getByRole('dialog').filter({ hasText: 'Забронировано' });
  this.bookingError = page.getByRole('dialog').filter({ hasText: /выбери другой|уже забронировано/ });
  this.bookingCard = page.getByTestId('upcoming-meetings');
  this.profileSkillList = page.getByTestId("can-help-skills");
  this.slotCard = page.locator('[data-slot-status="free"]');
  this.cancelBookingCard = page.locator('section').filter({ hasText: 'Прошедшие и отменённые'}).locator('[data-booking-id]');
  }
  


async findingSlot (skillTag: string) {
  await this.page.goto("/pomidorqa");
  await this.skillFilterInput.fill(skillTag);
  await this.skillSearchButton.click(); 
}


async openCard (name: string) { 
  await this.personCard.filter({ hasText: name }).click();  
}

async confirmBooking () {
  await  this.confirmationButton.click();
};

async bookingSlot (timeout = 20_000) {
  const deadLine = Date.now() + timeout;

   while (Date.now() <= deadLine) {
    try { 
    //await this.slotDay.first().waitFor({ state: "visible", timeout: 8_000 });
    await this.slotDay.first().click(); 
    //await this.slotTime.first().waitFor({ state: "visible", timeout: 8_000 });
    await this.slotTime.first().click();
    await this.confirmationModal.waitFor({ state: "visible", timeout: 3_000 });
    return;
    } catch {}
  };
      throw new Error(
        `Бронирование за ${timeout} мс на ${this.page.url()} не осуществлено`
    )};

async myBookingList () { 
  await this.page.goto("/pomidorqa/bookings"); 
}

cancelBookingButton (name: string) {
  return this.page.locator('[data-booking-id]').filter({ hasText: name }).getByRole('button', { name: 'Отменить' });
}

}