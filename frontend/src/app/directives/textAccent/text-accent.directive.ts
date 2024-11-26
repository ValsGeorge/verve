import { Directive, ElementRef, Renderer2, OnInit } from '@angular/core';
import { LightdarkService } from 'src/app/services/lightdark/lightdark.service';

@Directive({
  selector: '[appTextAccent]',
})
export class TextAccentDirective implements OnInit {
  constructor(
    private themeService: LightdarkService,
    private el: ElementRef,
    private renderer: Renderer2
  ) {}

  accentColor = '';

  ngOnInit(): void {
    this.accentColor = this.themeService.getAccentColor();
    const isBright = this.isColorBright(this.accentColor);

    // Add the hover text color class based on the brightness of the accent color
    const hoverClass = isBright ? 'hover:text-black' : 'hover:text-text';
    this.renderer.addClass(this.el.nativeElement, hoverClass);

    // Subscribe to the color change event
    this.themeService.colorChange$.subscribe((color) => {
      this.accentColor = color;
      const isBright = this.isColorBright(this.accentColor);

      // Add the hover text color class based on the brightness of the accent color
      const hoverClass = isBright ? 'hover:text-black' : 'hover:text-text';
      this.renderer.addClass(this.el.nativeElement, hoverClass);
    });
  }

  private isColorBright(color: string): boolean {
    const rgb = parseInt(color.slice(1), 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = (rgb >> 0) & 0xff;
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 180; // If the brightness is above 180, the color is considered bright
  }
}
