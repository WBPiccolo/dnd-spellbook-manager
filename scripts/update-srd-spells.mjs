/**
 * Downloads the spells of the System Reference Documents and saves them in the
 * format of the app, in src/assets/spells. Run it with "npm run update-spells".
 *
 * Spells come from https://open5e.com. Its SRD 5.1 class lists also contain
 * subclass spells and miss the Paladin, so those come from https://www.dnd5eapi.co
 */
import { writeFile } from 'node:fs/promises';

const OUTPUT = new URL('../src/assets/spells/', import.meta.url);
const CLASSES_2014 = ['Bard', 'Cleric', 'Druid', 'Paladin', 'Ranger', 'Sorcerer', 'Warlock', 'Wizard'];
/** Spells missing from the class lists of dnd5eapi */
const MISSING_CLASSES_2014 = { Bard: ['Faerie Fire'] };

const CASTING_TIMES = { 'action': '1 action', 'bonus-action': '1 bonus action', 'reaction': '1 reaction' };

async function getResults(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${url}: ${response.status}`);
  }
  const { results, next } = await response.json();
  if (next) {
    throw new Error(`${url}: more than one page of results`);
  }
  return results;
}

const spellKey = name => name.toLowerCase().replace(/[^a-z]/g, '');
const capitalize = text => text.charAt(0).toUpperCase() + text.slice(1);

/** Some tables have all their rows on a single line: "text | a | b | |---|---| | 1 | 2 | text" */
function splitInlineTables(text) {
  return text.split('\n').map(line => {
    if (!/\|\s*:?-{3}/.test(line) || /^[\s|:-]+$/.test(line)) {
      return line;
    }
    const start = line.indexOf('|');
    const end = line.lastIndexOf('|') + 1;
    const table = line.slice(start, end).replace(/\|\s*\|/g, '|\n|');
    return [line.slice(0, start), table, line.slice(end)].join('\n');
  }).join('\n');
}

/** The cards show plain text: this removes the markdown, keeping line breaks and lists */
function toPlainText(markdown) {
  return splitInlineTables((markdown || '').replace(/\r/g, ''))
    .replace(/ _([^_\n]+\.)_ /g, '\n$1 ') // titles of the options, when they are inline
    .replace(/\s*### [A-Z]-[A-Z] Spells\s*$/, '') // leftover of the next chapter
    .replace(/^\s*\|?[\s:|-]*-{3}[\s:|-]*\|?\s*$\n?/gm, '') // header line of tables
    .replace(/^\s*\|\s*(.*?)\s*\|\s*$/gm, (_, row) => row.split(/\s*\|\s*/).join(' | '))
    .replace(/^\s*#+\s*/gm, '')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .replace(/\*+/g, '')
    .replace(/(^|[\s(])_+(\S(?:.*?\S)?)_+(?=[\s).,;:]|$)/gm, '$1$2')
    .replace(/[ \t]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\s(?:\| )?(Table: [^|\n]+?)(?: \| |\n)/g, '\n$1\n') // titles of the tables
    .replace(/\n{2,}/g, '\n')
    .trim();
}

function toComponents(spell) {
  const components = [spell.verbal && 'V', spell.somatic && 'S', spell.material && 'M'].filter(Boolean).join(', ');
  const material = (spell.material_specified || '').trim().replace(/\.$/, '');
  return material ? `${components} (${material.replace(/^[A-Z](?=[a-z ])/, c => c.toLowerCase())})` : components;
}

function toSpell(spell, source, classes) {
  const castingTime = CASTING_TIMES[spell.casting_time] ?? spell.casting_time.replace(/^(\d+)(?=[a-z])/, '$1 ');
  const trigger = spell.reaction_condition ? `Reaction, ${spell.reaction_condition.trim()}.\n` : '';
  if (!classes.length) {
    throw new Error(`${source}: no class for ${spell.name}`);
  }
  const description = trigger + toPlainText(spell.desc);
  const atHigherLevels = toPlainText(spell.higher_level);
  if (/[*#<]|-{3}|\|\s*\||(^|\s)_|_(\s|$)/.test(description + atHigherLevels)) {
    console.warn(`${source}: check the text of ${spell.name}, it still has some markdown`);
  }
  return {
    name: spell.name,
    level: spell.level,
    school: spell.school.name,
    castingTime,
    range: spell.range_text,
    duration: spell.concentration ? `Up to ${spell.duration}` : capitalize(spell.duration),
    components: toComponents(spell),
    description,
    atHigherLevels,
    isRitual: spell.ritual,
    requiresConcentration: spell.concentration,
    source,
    classes: [...classes].sort(),
  };
}

const open5e = key => getResults(`https://api.open5e.com/v2/spells/?document__key=${key}&limit=1000&format=json`);

async function save(fileName, spells) {
  spells.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
  // One spell per line, to keep the differences between versions readable
  await writeFile(new URL(fileName, OUTPUT), `[\n${spells.map(spell => JSON.stringify(spell)).join(',\n')}\n]\n`);
  console.log(`${fileName}: ${spells.length} spells`);
}

const [spells2014, spells2024, ...classLists] = await Promise.all([
  open5e('srd-2014'),
  open5e('srd-2024'),
  ...CLASSES_2014.map(name => getResults(`https://www.dnd5eapi.co/api/2014/classes/${name.toLowerCase()}/spells`)),
]);

const classes2014 = new Map();
CLASSES_2014.forEach((className, i) => {
  const names = [...classLists[i].map(spell => spell.name), ...(MISSING_CLASSES_2014[className] || [])];
  for (const key of new Set(names.map(spellKey))) {
    classes2014.set(key, [...(classes2014.get(key) || []), className]);
  }
});

await save('srd-5.1.json', spells2014.map(spell => toSpell(spell, 'SRD 5.1', classes2014.get(spellKey(spell.name)) || [])));
await save('srd-5.2.json', spells2024.map(spell => toSpell(spell, 'SRD 5.2', spell.classes.map(c => c.name))));
