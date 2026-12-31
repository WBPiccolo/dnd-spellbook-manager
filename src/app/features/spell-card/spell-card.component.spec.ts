import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpellCardComponent } from './spell-card.component';

describe('SpellCardComponent', () => {
  let component: SpellCardComponent;
  let fixture: ComponentFixture<SpellCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpellCardComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SpellCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('spell', { name: 'Fireball', level: 3, description: '8d6', classes: ['Sorcerer', 'Wizard'] });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
