import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CatalogueSpell, Spell } from '../../../models/spell';
import { SpellCatalogueService } from '../../shared/services/spell-catalogue.service';
import { SpellCatalogueComponent } from './spell-catalogue.component';

describe('SpellCatalogueComponent', () => {
  let component: SpellCatalogueComponent;
  let fixture: ComponentFixture<SpellCatalogueComponent>;

  const spell = (name: string, level: number, classes: string[]) =>
    ({ name, level, classes, source: 'SRD 5.1', description: '' }) as unknown as CatalogueSpell;

  beforeEach(async () => {
    const spells = [spell('Fire Bolt', 0, ['Wizard']), spell('Bless', 1, ['Cleric', 'Paladin']), spell('Fireball', 3, ['Sorcerer', 'Wizard'])];
    TestBed.configureTestingModule({
      imports: [SpellCatalogueComponent],
      providers: [{ provide: SpellCatalogueService, useValue: { getSpells: async () => spells } }]
    });
    fixture = TestBed.createComponent(SpellCatalogueComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('edition', '5e');
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should filter by name, level and class together', () => {
    component.search.set('FIRE');
    component.className.set('Wizard');
    expect(component.results().map(s => s.name)).toEqual(['Fire Bolt', 'Fireball']);
    component.level.set('0');
    expect(component.results().map(s => s.name)).toEqual(['Fire Bolt']);
  });

  it('should add the spell with all its classes, only once', () => {
    const added: Spell[] = [];
    component.addSpell.subscribe(s => added.push(s));
    component.add(component.spells()[1]);
    expect(added[0].classes).toEqual(['Cleric', 'Paladin']);

    fixture.componentRef.setInput('spellbook', added);
    expect(component.isAdded(component.spells()[1])).toBeTrue();
    component.add(component.spells()[1]);
    expect(added.length).toBe(1);
  });
});
