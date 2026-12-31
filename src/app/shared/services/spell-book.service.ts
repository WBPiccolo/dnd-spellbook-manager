import { Injectable, WritableSignal, signal } from '@angular/core';
import { CatalogueSpell, SavedSpell, Spell } from '../../../models/spell';

@Injectable({
  providedIn: 'root'
})
export class SpellBookService {
  spellBookSignal: WritableSignal<Spell[]> = signal([]);
  private readonly localStorageItemName = 'spellbook';
  private lastID = 0;
  //todo cripate
  constructor() { }

  loadFromLocalStorage() {
    const localStorageData = localStorage.getItem(this.localStorageItemName);
    let loadedSpellbook: SavedSpell[] = [];
    if (localStorageData) {
      loadedSpellbook = JSON.parse(localStorageData) as SavedSpell[];
      this.spellBookSignal.set(loadedSpellbook.map(spell => this.toSpell(spell)));
      console.log('loaded spellbook from localStorage', loadedSpellbook);
    } else {
      console.log(`couldn't find a saved spellbook!`);
    }
  }

  /** Unique even when many spells are loaded in the same millisecond */
  private newID(): number {
    this.lastID = Math.max(new Date().getTime(), this.lastID + 1);
    return this.lastID;
  }

  private toSpell({ class: className, ...spell }: SavedSpell): Spell {
    return { ...spell, classes: spell.classes ?? (className ? [className] : []), spellID: this.newID() };
  }

  saveToLocalStorage() {
    const spellbook = this.spellBookSignal();
    console.log('salvo ', spellbook);
    if (spellbook) {
      localStorage.setItem(this.localStorageItemName, JSON.stringify(spellbook));
    }
  }

  addSpell(newSpell: CatalogueSpell) {
    this.addSpells([newSpell]);
  }

  addSpells(newSpells: CatalogueSpell[]) {
    const spells: Spell[] = newSpells.map(spell => ({ ...spell, spellID: this.newID() }));
    this.spellBookSignal.update(spellBook => spellBook.concat(spells).sort((a, b) => a.level - b.level));

    this.saveToLocalStorage();
  }

  editSpell(newSpell: Spell) {
    this.spellBookSignal.update(spellBook => spellBook.map(spell => spell.spellID === newSpell.spellID ? newSpell : spell));

    this.saveToLocalStorage();

  }

  deleteSpell(spell: Spell) {
    console.log('elimino la spell', spell)
    const spellBook = this.spellBookSignal();
    const filteredSpellBook = spellBook.filter(savedSpell => savedSpell.spellID !== spell.spellID);
    console.log(spellBook.length, filteredSpellBook.length)

    this.spellBookSignal.set(filteredSpellBook);
    this.saveToLocalStorage();
  }

  /** Replaces the spellbook with the one of the file. If the file is not valid it fails, without changing anything */
  async loadFromFile(file: File): Promise<void> {
    const spells = (JSON.parse(await file.text()) as SavedSpell[]).map(spell => this.toSpell(spell));
    this.spellBookSignal.set(spells);
    this.saveToLocalStorage();
  }

  exportJSON() {
    const link = document.createElement('a');
    const file = new Blob([JSON.stringify(this.spellBookSignal())], { type: 'application/json' });
    link.href = URL.createObjectURL(file);
    link.download = 'spellbook.json';
    link.click();
    URL.revokeObjectURL(link.href);
  }
}
