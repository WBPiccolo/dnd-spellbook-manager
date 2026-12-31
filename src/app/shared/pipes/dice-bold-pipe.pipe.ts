import { Pipe, PipeTransform, SecurityContext } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Pipe({
  name: 'diceBoldPipe',
  standalone: true
})
export class DiceBoldPipePipe implements PipeTransform {
  
  constructor(private sanitizer: DomSanitizer) {}

  transform(value: string, ...args: unknown[]): string {
    const regex = /\b\d*d\d+([+\-/*]\d+)?/gi;
    return this.sanitize(this.replace(value, regex)) || value;
  }
  
  replace(str: string, regex: RegExp) {
    return str.replace(regex, '<b>$&</b>');
  }

  sanitize(str: any) {
    return this.sanitizer.sanitize(SecurityContext.HTML, str);
  }
}
