import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { CatalogueSpell, spellKey } from '../../../models/spell';
import { SpellBookService } from '../../shared/services/spell-book.service';
import { Edition, SpellCatalogueService } from '../../shared/services/spell-catalogue.service';
import { findSpells, parseNames } from '../../shared/utils/find-spells';

@Component({
  selector: 'app-spell-import',
  imports: [],
  templateUrl: './spell-import.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SpellImportComponent {
  readonly mode = signal<'json' | 'names'>('json');
  readonly fileError = signal(false);

  readonly editions: { id: Edition, label: string }[] = [
    { id: '5e', label: '5E' },
    { id: '5.5e', label: '5.5E' }
  ];
  readonly edition = signal<Edition>('5e');
  readonly text = signal('');
  readonly catalogueError = signal(false);
  /** How many spells the last click added */
  readonly addedCount = signal<number | null>(null);

  private readonly catalogue = signal<CatalogueSpell[] | null>(null);

  /** What the pasted list contains, null while the spells are loading */
  readonly result = computed(() => {
    const catalogue = this.catalogue();
    if (!catalogue) {
      return null;
    }
    const { found, missing } = findSpells(parseNames(this.text()), catalogue);
    const saved = new Set(this.spellbookService.spellBookSignal().map(spellKey));
    return {
      toAdd: found.filter(spell => !saved.has(spellKey(spell))),
      alreadyAdded: found.filter(spell => saved.has(spellKey(spell))),
      missing
    };
  });

  readonly spellbookService = inject(SpellBookService);
  private readonly catalogueService = inject(SpellCatalogueService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  open() {
    this.fileError.set(false);
    this.addedCount.set(null);
    this.dialog().nativeElement.showModal();
  }

  close() {
    this.dialog().nativeElement.close();
  }

  async importFile(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    // Lets the user pick the same file again
    input.value = '';
    if (!file) {
      return;
    }
    try {
      await this.spellbookService.loadFromFile(file);
      this.close();
    } catch (error) {
      console.error(error);
      this.fileError.set(true);
    }
  }

  showNames() {
    this.mode.set('names');
    this.loadEdition(this.edition());
  }

  async loadEdition(edition: Edition) {
    this.edition.set(edition);
    this.catalogue.set(null);
    this.catalogueError.set(false);
    try {
      const spells = await this.catalogueService.getSpells(edition);
      // The user may have chosen the other edition meanwhile
      if (this.edition() === edition) {
        this.catalogue.set(spells);
      }
    } catch (error) {
      console.error(error);
      if (this.edition() === edition) {
        this.catalogueError.set(true);
      }
    }
  }

  changeText(event: Event) {
    this.text.set((event.target as HTMLTextAreaElement).value);
    this.addedCount.set(null);
  }

  addFound() {
    const result = this.result();
    if (!result?.toAdd.length) {
      return;
    }
    this.spellbookService.addSpells(result.toAdd);
    this.addedCount.set(result.toAdd.length);
    // The names not found stay there, to correct them or try the other edition
    this.text.set(result.missing.join('\n'));
    if (!result.missing.length) {
      this.close();
    }
  }

  names(spells: CatalogueSpell[]): string {
    return spells.map(spell => spell.name).join(', ');
  }
}
