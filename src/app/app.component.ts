import { Component, ElementRef, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';

import { TopBarComponent } from './features/top-bar/top-bar.component';
import { Spell } from '../models/spell';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SpellFormComponent } from './features/spell-form/spell-form.component';
import { SpellCardComponent } from './features/spell-card/spell-card.component';
import { SpellCatalogueComponent } from './features/spell-catalogue/spell-catalogue.component';
import { SpellImportComponent } from './features/spell-import/spell-import.component';
import { AccordionComponent } from './features/accordion/accordion.component';
import { SpellCostants } from '../models/spells.costants';
import { SpellBookService } from './shared/services/spell-book.service';
import { Edition } from './shared/services/spell-catalogue.service';

/** Where a new spell comes from: the rules of an edition, or the user */
type AddMode = Edition | 'custom';

@Component({
  selector: 'app-root',
  imports: [TopBarComponent, ReactiveFormsModule, SpellFormComponent, SpellCardComponent, SpellCatalogueComponent, SpellImportComponent, AccordionComponent],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class AppComponent implements OnInit {

  schools = SpellCostants.SCHOOLS;
  levels = SpellCostants.LEVELS;
  classes = SpellCostants.CLASSES;

  spellForm: FormGroup = new FormGroup({
    name: new FormControl<string>('', Validators.required),
    level: new FormControl<number>(0),
    school: new FormControl<string>('', Validators.required),
    castingTime: new FormControl<string>(''),
    duration: new FormControl<string>(''),
    components: new FormControl<string>(''),
    description: new FormControl<string>('', Validators.required),
    atHigherLevels: new FormControl<string>(''),
    source: new FormControl<string>(''),
    isRitual: new FormControl<boolean>(false),
    requiresConcentration: new FormControl<boolean>(false),
    range: new FormControl<string>(''),
    classes: new FormControl<string[]>([], Validators.required),
    spellID: new FormControl<number>(-1)
  });

  readonly addModes: { id: AddMode, label: string }[] = [
    { id: '5e', label: '5E' },
    { id: '5.5e', label: '5.5E' },
    { id: 'custom', label: 'Custom' }
  ];
  addMode: AddMode = '5e';
  openAccordion: boolean = false;
  editMode: boolean = false;
  selectedSpell: Spell | null = null;
  /** The spell of the confirmation dialog */
  spellToRemove: Spell | null = null;

  @ViewChild('removeDialog') removeDialog!: ElementRef<HTMLDialogElement>;

  @ViewChild('spellbook') spellbookRef!: ElementRef;

  @ViewChild('accordion', { read: ElementRef }) accordionRef!: ElementRef;

  constructor(
    public spellbookService: SpellBookService
  ) { }

  ngOnInit(): void {
    this.spellbookService.loadFromLocalStorage();
  }

  manageAddClick() {
    const newSpell: Spell = this.spellForm.value;

    this.spellbookService.addSpell(newSpell);

    this.scrollToSpellbook();
    this.resetForm();
  }

  manageEditClick() {
    const spell: Spell = { ...this.spellForm.value };
    console.log('edit spell', spell);
    this.spellbookService.editSpell(spell);

    this.scrollToSpellbook();
    this.closeForm();
  }

  askRemove(spell: Spell) {
    this.spellToRemove = spell;
    this.removeDialog.nativeElement.showModal();
  }

  confirmRemove() {
    const spell = this.spellToRemove;
    if (spell) {
      this.spellbookService.deleteSpell(spell);
      if (spell === this.selectedSpell) {
        this.closeForm();
      }
    }
    this.removeDialog.nativeElement.close();
  }

  manageExportClick() {
    this.spellbookService.exportJSON();
  }

  /** The printed layout is in the templates, with Tailwind's "print:" classes */
  printSpellBook() {
    window.print();
  }

  spellClick(spell: Spell) {
    console.log('clicked spell', spell)
    this.resetForm();
    this.spellForm.patchValue(spell);
    this.selectedSpell = spell;
    this.openAccordion = true;
    this.editMode = true;
    this.scrollToAccordion();
  }

  scrollToSpellbook() {
    if (this.spellbookRef?.nativeElement) {
      (this.spellbookRef.nativeElement as HTMLElement).scrollIntoView();
    }
  }

  scrollToAccordion() {
    if (this.accordionRef?.nativeElement) {
      (this.accordionRef.nativeElement as HTMLElement).scrollIntoView({ behavior: 'smooth' });
    }
  }

  handleAccordionStatus(data: boolean) {
    this.openAccordion = data;
    if (!data) {
      this.closeForm();
    }
  }

  /** Empties the form, keeping a valid level: a null one would show up on the card */
  resetForm() {
    this.spellForm.reset({ level: 0, classes: [], isRitual: false, requiresConcentration: false });
  }

  closeForm() {
    this.editMode = false;
    this.openAccordion = false;
    this.selectedSpell = null;
    this.resetForm();
  }
}
