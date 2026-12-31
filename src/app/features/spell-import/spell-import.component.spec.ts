import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CatalogueSpell } from '../../../models/spell';
import { SpellBookService } from '../../shared/services/spell-book.service';
import { SpellCatalogueService } from '../../shared/services/spell-catalogue.service';
import { SpellImportComponent } from './spell-import.component';

describe('SpellImportComponent', () => {
  let component: SpellImportComponent;
  let fixture: ComponentFixture<SpellImportComponent>;
  let service: SpellBookService;

  beforeEach(async () => {
    spyOn(localStorage, 'setItem');
    const spells = ['Fire Bolt', 'Shield'].map(name => ({ name, level: 0, classes: ['Wizard'], source: 'SRD 5.1' }) as unknown as CatalogueSpell);
    TestBed.configureTestingModule({
      imports: [SpellImportComponent],
      providers: [{ provide: SpellCatalogueService, useValue: { getSpells: async () => spells } }]
    });
    service = TestBed.inject(SpellBookService);
    fixture = TestBed.createComponent(SpellImportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should add the spells found and keep the other names', async () => {
    component.showNames();
    await fixture.whenStable();
    component.text.set('fire bolt\nHex');
    component.addFound();
    expect(service.spellBookSignal().map(spell => spell.name)).toEqual(['Fire Bolt']);
    expect(component.text()).toBe('Hex');

    component.text.set('Fire Bolt, Shield');
    expect(component.names(component.result()!.toAdd)).toBe('Shield');
    expect(component.names(component.result()!.alreadyAdded)).toBe('Fire Bolt');
  });

  it('should keep the spellbook if the file is not valid', async () => {
    service.addSpells([{ name: 'Mine', level: 0 } as CatalogueSpell]);
    await expectAsync(service.loadFromFile(new File(['{"a": 1}'], 'wrong.json'))).toBeRejected();
    expect(service.spellBookSignal().map(spell => spell.name)).toEqual(['Mine']);
  });
});
