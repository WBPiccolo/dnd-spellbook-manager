import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideNoopAnimations()]
    }).compileComponents();
  });

  it('should render title', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('DnD Spellbook Manager');
  });

  it('should remove a spell only after the confirmation', () => {
    spyOn(localStorage, 'getItem').and.returnValue(JSON.stringify(
      ['Bless', 'Shield'].map(name => ({ name, level: 1, description: '', classes: [] }))));
    spyOn(localStorage, 'setItem');
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const names = () => fixture.componentInstance.spellbookService.spellBookSignal().map(spell => spell.name);

    page.querySelector<HTMLElement>('[aria-label="Remove Bless"]')!.click();
    expect(fixture.componentInstance.removeDialog.nativeElement.open).toBeTrue();
    expect(names()).toEqual(['Bless', 'Shield']);

    fixture.componentInstance.confirmRemove();
    expect(fixture.componentInstance.removeDialog.nativeElement.open).toBeFalse();
    expect(names()).toEqual(['Shield']);
  });
});
