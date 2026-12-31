import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
    selector: 'app-top-bar',
    imports: [],
    templateUrl: './top-bar.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class TopBarComponent {
  @Input() spellCount: number = 0;
  @Input() enableImport: boolean = true;
  /** Enables both export and print: they need at least one spell */
  @Input() enableExport: boolean = true;

  @Output() importClick: EventEmitter<File> = new EventEmitter<File>();
  @Output() exportClick: EventEmitter<MouseEvent> = new EventEmitter<MouseEvent>();
  @Output() printClick: EventEmitter<MouseEvent> = new EventEmitter<MouseEvent>();

  fileChanged(event: Event) {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (file) {
      this.importClick.emit(file);
    }
    // Lets the user pick the same file again
    target.value = '';
  }
}
