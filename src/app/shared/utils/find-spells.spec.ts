import { CatalogueSpell } from '../../../models/spell';
import { findSpells, parseNames } from './find-spells';

describe('parseNames', () => {
  it('should read lists written in different ways', () => {
    expect(parseNames("Cantrips: Fire Bolt, Light\n\n1st level (4 slots):\n- Detect Magic (ritual)\n2) Shield; Bless\r\n"))
      .toEqual(['Fire Bolt', 'Light', 'Detect Magic', 'Shield', 'Bless']);
  });
});

describe('findSpells', () => {
  const spells = ['Acid Arrow', 'Arcane Hand', 'Blindness/Deafness', "Hunter's Mark"].map(name => ({ name }) as CatalogueSpell);

  it('should find the spells whatever the way they are written', () => {
    const { found, missing } = findSpells(
      ["Melf's Acid Arrow", 'acid arrow', "Bigby’s Hand", 'blindness deafness', 'HUNTER’S MARK', 'Unknown', 'unknown'], spells);
    expect(found).toEqual(spells);
    expect(missing).toEqual(['unknown']);
  });
});
