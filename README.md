# DnD Spellbook Manager

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 17.0.8. \
I needed a simple application to handle my spell (custom ones too), so I wrote this.


## Writing a spell
You can use the form or import a JSON file with this structure: 
```typescript
[{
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
}...]
```
Files with a single `class: string`, exported by older versions, still work.

## Adding a spell from the rules
"Add a spell" lists the spells of the System Reference Documents: SRD 5.1 (5e, 2014) and SRD 5.2 (5.5e, 2024).
Other official spells are not included, because they are not released under an open license.

The spells are saved in `src/assets/spells`; `npm run update-spells` downloads them again from [Open5e](https://open5e.com) and [D&D 5e API](https://www.dnd5eapi.co).

This work includes material taken from the System Reference Document 5.1 ("SRD 5.1") by Wizards of the Coast LLC and available at https://dnd.wizards.com/resources/systems-reference-document. The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License available at https://creativecommons.org/licenses/by/4.0/legalcode.

This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.

The texts were converted to the format of this app.

## Importing a list of spells
The import button reads a JSON file, which replaces the spellbook, or a pasted list of names (in English, one per line or separated by commas).
The spells of the list are added from the edition you choose.

## Saving a spell
You can save the spellbook as a json file by clicking the "export" button.\
At each operation the spellbook is saved in the local storage, too.


## Printing the spell
Press the print button: the cards are laid out on A4 paper, 9 per page (66 x 86 mm each).