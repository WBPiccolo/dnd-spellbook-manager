import { CatalogueSpell } from '../../../models/spell';

/** The free rules rename the spells that have the name of a famous wizard */
const ALIASES: Record<string, string> = {
  bigbyshand: 'arcanehand',
  mordenkainenssword: 'arcanesword',
  nystulsmagicaura: 'arcanistsmagicaura'
};

/** Ignores case, accents, spaces and punctuation */
function toKey(name: string): string {
  return name.normalize('NFD').toLowerCase().replace(/[^a-z]/g, '');
}

/**
 * Splits a pasted list: one name per line, or separated by commas or semicolons.
 * Leaves out bullets, numbers, titles like "Cantrips:" and notes like "(ritual)".
 */
export function parseNames(text: string): string[] {
  return text
    .split('\n')
    .map(line => line.replace(/^[^:]*:/, '').replace(/\([^)]*\)/g, ''))
    .flatMap(line => line.split(/[,;]/))
    .map(name => name.replace(/^\s*(?:[-–—*•]|\d+[.)])\s*/, '').trim())
    .filter(name => toKey(name));
}

export function findSpells(names: string[], spells: CatalogueSpell[]): { found: CatalogueSpell[], missing: string[] } {
  const byKey = new Map(spells.map(spell => [toKey(spell.name), spell]));
  const found = new Set<CatalogueSpell>();
  const missing = new Map<string, string>();

  for (const name of names) {
    const key = toKey(name);
    // "Melf's Acid Arrow" is "Acid Arrow" in the free rules
    const spell = byKey.get(key) ?? byKey.get(ALIASES[key]) ?? byKey.get(toKey(name.replace(/^\S+['’]s?\s+/, '')));
    if (spell) {
      found.add(spell);
    } else {
      missing.set(key, name);
    }
  }
  return { found: [...found], missing: [...missing.values()] };
}
