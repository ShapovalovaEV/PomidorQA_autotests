import { type Page, type Locator } from "@playwright/test"; 



export class ProfilePage { 

  readonly page: Page;
  readonly profileNameInput: Locator;
  readonly profileSaveButton: Locator;
  readonly telegramInput: Locator;
  readonly timeZoneSelect: Locator;
  readonly aboutUserInput: Locator;
  readonly skillInput: Locator;
  readonly skillType: Locator;
  readonly skillAdd: Locator;
  readonly skillChip: Locator;
  readonly slotDateInput: Locator;
  readonly slotTimeInput: Locator;
  readonly slotAdd: Locator;
  readonly slotCard: Locator;
  readonly slotCardDelete: Locator;

  constructor(page: Page) {

  this.page = page;  
  this.profileNameInput = page.locator('[name="name"]');
  this.profileSaveButton = page.getByRole('button', { name: 'Сохранить'} );
  this.telegramInput = page.locator('[name="telegram"]');
  this.timeZoneSelect = page.locator('[name="timezone"]');
  this.aboutUserInput = page.locator('[name="bio"]');
  this.skillInput = page.locator('#pomidorqa-profile-skill-input');
  this.skillType = page.locator('#pomidorqa-profile-skill-type');
  this.skillAdd = page.getByRole('button', { name: 'Добавить'} ); 
  this.skillChip = page.locator('[data-skill-tag]');
  this.slotDateInput = page.locator('#pomidorqa-slots-date'); 
  this.slotTimeInput = page.locator('#pomidorqa-slots-time'); 
  this.slotAdd = page.getByRole('button', { name: 'Добавить слот'} );
  this.slotCard = page.locator('[data-slot-status="free"]');
  this.slotCardDelete = page.locator('[data-slot-status="free"]').filter({ hasText: "12:00" }).getByRole("button", { name: "Удалить" });
  }
  
async nameChange (newName: string) {
  await this.profileNameInput.fill(newName);
  await this.profileSaveButton.click();
}

async saveEmptyField () {
  await this.skillInput.clear(); 
  await this.skillAdd.click(); 
}

async fillPage (telegram: string, timeZone: string, bio: string) {
  await this.telegramInput.fill(telegram);
  await this.timeZoneSelect.selectOption(timeZone);
  await this.aboutUserInput.fill(bio);
  await this.profileSaveButton.click();
}

profileSkillItem (skill: string) {
  return this.page.locator(`[data-skill-tag="${skill}"]`);
}
  
async addSlot() {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000); 
  const date = tomorrow.toISOString().slice(0, 10); 
  await this.page.goto("/pomidorqa/profile/slots"); 
  await this.slotDateInput.fill(date); 
  await this.slotTimeInput.fill("12:00"); 
  const added = this.page.waitForResponse(
    (response) =>
      response.url().endsWith("/pomidorqa/profile/slots") &&
      response.request().method() === "POST"
  );
  await this.slotAdd.click();
  await added;
}

async deleteSlot() {
  await this.slotCardDelete.click();
};


async addSkill( skill: string) {
  await this.page.goto("/pomidorqa/profile"); 
  await this.skillInput.fill(skill); 
  await this.skillType.selectOption("can_help");
  await this.skillAdd.click();
}


async addLearnSkill( skill: string) {
  await this.page.goto("/pomidorqa/profile"); 
  await this.skillInput.fill(skill); 
  await this.skillType.selectOption("want_to_learn");
  await this.skillAdd.click();
}


async goto() {
  await this.page.goto('/pomidorqa/profile');
}

async goto_main() {
  await this.page.goto('/pomidorqa');
}

async goto_slots() {
  await this.page.goto('/pomidorqa/profile/slots');
}

}