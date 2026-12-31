import { TestBed } from '@angular/core/testing';
import { DiceBoldPipePipe } from './dice-bold-pipe.pipe';

describe('DiceBoldPipePipe', () => {
  let pipe: DiceBoldPipePipe;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [DiceBoldPipePipe] });
    pipe = TestBed.inject(DiceBoldPipePipe);
  });

  it('should keep each dice roll of the text', () => {
    expect(pipe.transform('8d6 fire, 1d4+1 cold, a d20')).toBe('<b>8d6</b> fire, <b>1d4+1</b> cold, a <b>d20</b>');
  });
});
