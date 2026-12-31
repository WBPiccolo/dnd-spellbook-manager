import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
    selector: 'app-spell-form',
    imports: [ReactiveFormsModule],
    templateUrl: './spell-form.component.html',
    changeDetection: ChangeDetectionStrategy.Eager
})
export class SpellFormComponent {
  @Input() spellForm: FormGroup = new FormGroup({});
  @Input() levels: number[] = [];
  @Input() schools: string[] = [];
  @Input() classes: string[] = [];

  hasClass(name: string): boolean {
    return !!this.spellForm.value.classes?.includes(name);
  }

  toggleClass(name: string) {
    // Rebuilt from the full list to keep the classes in order
    const classes = this.classes.filter(c => c === name ? !this.hasClass(c) : this.hasClass(c));
    this.spellForm.patchValue({ classes });
  }
} 
