import { TextAccentDirective } from './text-accent.directive';
import { ElementRef, Renderer2 } from '@angular/core';
import { LightdarkService } from '../../services/lightdark/lightdark.service';

describe('TextAccentDirective', () => {
  let elementRef: ElementRef;
  let renderer: jasmine.SpyObj<Renderer2>;
  let lightdarkService: jasmine.SpyObj<LightdarkService>;

  beforeEach(() => {
    elementRef = new ElementRef(document.createElement('div'));
    renderer = jasmine.createSpyObj('Renderer2', ['setStyle']);
    lightdarkService = jasmine.createSpyObj('LightdarkService', ['getTheme']);
  });

  it('should create an instance', () => {
    const directive = new TextAccentDirective(
      lightdarkService,
      elementRef,
      renderer
    );
    expect(directive).toBeTruthy();
  });
});
