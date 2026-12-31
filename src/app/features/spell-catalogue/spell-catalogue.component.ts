import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { CatalogueSpell, Spell, spellKey } from '../../../models/spell';
import { DiceBoldPipePipe } from '../../shared/pipes/dice-bold-pipe.pipe';
import { Edition, SpellCatalogueService } from '../../shared/services/spell-catalogue.service';

@Component({
  selector: 'app-spell-catalogue',
  imports: [DiceBoldPipePipe],
  templateUrl: './spell-catalogue.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SpellCatalogueComponent {
  readonly edition = input.required<Edition>();
  readonly spellbook = input<Spell[]>([]);
  readonly levels = input<number[]>([]);
  readonly classes = input<string[]>([]);
  readonly addSpell = output<Spell>();

  readonly search = signal('');
  readonly level = signal('');
  readonly className = signal('');
  /** Name of the spell whose text is shown */
  readonly openSpell = signal('');

  readonly spells = signal<CatalogueSpell[]>([]);
  readonly status = signal<'loading' | 'ready' | 'error'>('loading');

  /** Classes without spells in this edition, like the Fighter, are left out */
  readonly availableClasses = computed(() =>
    this.classes().filter(name => this.spells().some(spell => spell.classes.includes(name))));

  readonly results = computed(() => {
    const search = this.search().trim().toLowerCase();
    const level = this.level();
    const className = this.className();
    return this.spells().filter(spell =>
      spell.name.toLowerCase().includes(search)
      && (level === '' || spell.level === Number(level))
      && (className === '' || spell.classes.includes(className)));
  });

  private readonly added = computed(() =>
    new Set(this.spellbook().map(spellKey)));

  private readonly catalogue = inject(SpellCatalogueService);

  constructor() {
    effect(() => {
      this.load(this.edition());
    });
  }

  async load(edition: Edition) {
    this.status.set('loading');
    try {
      const spells = await this.catalogue.getSpells(edition);
      // The user may have chosen the other edition meanwhile
      if (this.edition() === edition) {
        this.spells.set(spells);
        this.status.set('ready');
      }
    } catch (error) {
      console.error(error);
      if (this.edition() === edition) {
        this.status.set('error');
      }
    }
  }

  isAdded(spell: CatalogueSpell): boolean {
    return this.added().has(spellKey(spell));
  }

  add(spell: CatalogueSpell) {
    if (!this.isAdded(spell)) {
      this.addSpell.emit({ ...spell, spellID: -1 });
    }
  }

  value(event: Event): string {
    return (event.target as HTMLInputElement | HTMLSelectElement).value;
  }
}
