import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Spell } from '../../../models/spell';
import { SpellCostants } from '../../../models/spells.costants';
import { DiceBoldPipePipe } from "../../shared/pipes/dice-bold-pipe.pipe";

@Component({
    selector: 'app-spell-card',
    templateUrl: './spell-card.component.html',
    styleUrl: './spell-card.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DiceBoldPipePipe]
})
export class SpellCardComponent {
  @Input() spell!: Spell;
  @Input() width: number = 300;
  @Input() height: number = 500;

  /** The colours of all the classes of the spell, used for the borders */
  get classColours(): string {
    const colours = this.spell.classes.map(name => SpellCostants.CLASS_COLORS.get(name) || '#a08c66');
    // A gradient needs at least two colours
    while (colours.length < 2) {
      colours.push(colours[0] || '#a08c66');
    }
    return `linear-gradient(135deg, ${colours.join(', ')})`;
  }

  formatSpellLevel(level: number): string {
    if (level === 0) {
      return 'Cantrip,';
    }
    const levelStringMap = [
      'Cantrip', 'First', 'Second', 'Third',
      'Fourth', 'Fifth', 'Sixth', 'Seventh',
      'Eighth', 'Ninth', 'Tenth', 'Eleventh'
    ];

    return `${levelStringMap[level] ? levelStringMap[level] : level} level`;
  }

  /**
   * Font size (px) that fits the texts in the fixed-size printed card.
   * The space taken by a text grows with the square of its font size.
   */
  calculateFontSize(): number {
    const text = `${this.spell.description || ''}${this.spell.atHigherLevels || ''}`;
    const lineBreaks = text.split('\n').length - 1;
    // Each line break wastes most of a line
    const charNumber = text.length + lineBreaks * 60;
    // Lines of the other fields after the first one: each takes about 8% of the space of the text
    const { name, castingTime, range, duration, components, classes } = this.spell;
    const extraLines = Math.floor(((components?.length || 0) + classes.join(', ').length) / 34)
      + (name.length > 20 ? 1.5 : 0)
      + ([castingTime, range, duration].some(value => (value?.length || 0) > 14) ? 1 : 0);
    const space = 75000 * Math.max(1 - extraLines * 0.08, 0.3);
    return Math.min(13, Math.sqrt(space / Math.max(charNumber, 1)));
  }
}
