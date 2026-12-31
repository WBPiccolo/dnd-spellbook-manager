import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Spell } from '../../../models/spell';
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
  @Input() htmlColour: string = '';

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
    const charNumber = text.length + lineBreaks * 45;
    return Math.min(13, Math.sqrt(75000 / Math.max(charNumber, 1)));
  }
}
