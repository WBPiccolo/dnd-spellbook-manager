export interface Spell {
  name: string;
  level: number;
  school?: string;
  castingTime: string;
  range: string;
  duration: string;
  components?: string;
  description: string;
  atHigherLevels?: string;
  isRitual?: boolean;
  source?: string;
  requiresConcentration?: boolean;
  classes: string[];

  spellID: number;
}

/** A spell of the official rules, not yet in the spellbook */
export type CatalogueSpell = Omit<Spell, 'spellID'>;

/** Spells saved by older versions had only one class */
export type SavedSpell = Omit<Spell, 'classes'> & { classes?: string[], class?: string };

/** The same spell can be in the spellbook once for each source */
export function spellKey(spell: CatalogueSpell): string {
  return `${spell.source}|${spell.name}`;
}
