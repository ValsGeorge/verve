import { Directive, HostListener } from '@angular/core';

@Directive({
  selector: '[appClickStopPropagation]',
})
export class ClickStopPropagationDirective {
  @HostListener('click', ['$event'])
  public onClick(event: any): void {
    event.stopPropagation();
  }
  @HostListener('mousedown', ['$event'])
  public onMousedown(event: any): void {
    event.stopPropagation();
  }

  @HostListener('contextmenu', ['$event'])
  public onContextmenu(event: any): void {
    event.stopPropagation();
  }
}
