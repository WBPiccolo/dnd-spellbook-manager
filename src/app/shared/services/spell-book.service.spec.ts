import { TestBed } from '@angular/core/testing';
import { SpellBookService } from './spell-book.service';

describe('SpellBookService', () => {
  let service: SpellBookService;
  const names = () => service.spellBookSignal().map(spell => spell.name);

  beforeEach(() => {
    const spells = ['Fire Bolt', 'Fireball', 'Fireball'].map(name => ({ name, level: 0, class: 'Wizard', spellID: 1 }));
    spyOn(localStorage, 'getItem').and.returnValue(JSON.stringify(spells));
    spyOn(localStorage, 'setItem');
    service = TestBed.inject(SpellBookService);
    service.loadFromLocalStorage();
  });

  it('should convert the spells saved with a single class', () => {
    expect(service.spellBookSignal()[0].classes).toEqual(['Wizard']);
    expect('class' in service.spellBookSignal()[0]).toBeFalse();
  });

  it('should edit only the chosen spell', () => {
    service.editSpell({ ...service.spellBookSignal()[2], name: 'Edited' });
    expect(names()).toEqual(['Fire Bolt', 'Fireball', 'Edited']);
  });

  it('should delete only the chosen spell, even if others have the same name', () => {
    service.deleteSpell(service.spellBookSignal()[1]);
    expect(names()).toEqual(['Fire Bolt', 'Fireball']);
  });
});
