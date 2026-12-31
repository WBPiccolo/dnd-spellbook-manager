import { Injectable } from '@angular/core';
import { CatalogueSpell } from '../../../models/spell';

export type Edition = '5e' | '5.5e';

const FILES: Record<Edition, string> = {
  '5e': 'assets/spells/srd-5.1.json',
  '5.5e': 'assets/spells/srd-5.2.json'
};

/** Spells of the System Reference Documents, see scripts/update-srd-spells.mjs */
@Injectable({
  providedIn: 'root'
})
export class SpellCatalogueService {
  private readonly loaded = new Map<Edition, Promise<CatalogueSpell[]>>();

  getSpells(edition: Edition): Promise<CatalogueSpell[]> {
    let spells = this.loaded.get(edition);
    if (!spells) {
      spells = this.download(FILES[edition]);
      this.loaded.set(edition, spells);
      // Lets the user try again after an error
      spells.catch(() => this.loaded.delete(edition));
    }
    return spells;
  }

  private async download(url: string): Promise<CatalogueSpell[]> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`${url}: ${response.status}`);
    }
    return response.json();
  }
}
