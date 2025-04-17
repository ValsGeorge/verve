import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SvgComponent } from './svg.component';
import { Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { Pipe, PipeTransform } from '@angular/core';

// Create a mock SafeHtml pipe as it's needed in the template
@Pipe({ name: 'safeHtml' })
class MockSafeHtmlPipe implements PipeTransform {
  transform(value: any): any {
    return value;
  }
}

describe('SvgComponent', () => {
  let component: SvgComponent;
  let fixture: ComponentFixture<SvgComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SvgComponent, MockSafeHtmlPipe],
    });
    fixture = TestBed.createComponent(SvgComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default input values', () => {
    expect(component.iconName).toBe('');
    expect(component.size).toBe(20);
    expect(component.strokeWidth).toBe('2');
    expect(component.strokeLinecap).toBe('round');
    expect(component.otherClasses).toBe('');
  });

  it('should set custom input values', () => {
    component.iconName = 'plus';
    component.size = 30;
    component.strokeWidth = '3';
    component.strokeLinecap = 'square';
    component.otherClasses = 'custom-class';

    fixture.detectChanges();

    expect(component.iconName).toBe('plus');
    expect(component.size).toBe(30);
    expect(component.strokeWidth).toBe('3');
    expect(component.strokeLinecap).toBe('square');
    expect(component.otherClasses).toBe('custom-class');
  });

  it('should return default icon when iconName is empty', () => {
    expect(component.icon).toBe('<p>?</p>');
  });

  it('should return correct SVG for plus icon', () => {
    component.iconName = 'plus';
    fixture.detectChanges();

    expect(component.icon).toContain('stroke-width="2"');
    expect(component.icon).toContain('width="20"');
    expect(component.icon).toContain('height="20"');
  });

  it('should apply custom size to icon', () => {
    component.iconName = 'plus';
    component.size = 40;
    fixture.detectChanges();

    expect(component.icon).toContain('width="40"');
    expect(component.icon).toContain('height="40"');
  });

  it('should apply custom stroke width to icon', () => {
    component.iconName = 'plus';
    component.strokeWidth = '4';
    fixture.detectChanges();

    expect(component.icon).toContain('stroke-width="4"');
  });

  it('should apply custom stroke linecap to icon', () => {
    component.iconName = 'plus';
    component.strokeLinecap = 'square';
    fixture.detectChanges();

    expect(component.icon).toContain('stroke-linecap="square"');
  });

  it('should apply custom classes to icon', () => {
    component.iconName = 'plus';
    component.otherClasses = 'text-red-500 mx-2';
    fixture.detectChanges();

    expect(component.icon).toContain('class="text-red-500 mx-2"');
  });

  it('should render different icons correctly', () => {
    // Test a few different icons
    const iconNames = ['close', 'gear', 'play', 'pause', 'menu'];

    for (const name of iconNames) {
      component.iconName = name;
      fixture.detectChanges();
      expect(component.icon).toContain('<svg');
      expect(component.icon).toContain('</svg>');
      expect(component.icon).not.toBe('<p>?</p>');
    }
  });

  it('should handle non-existent icon names', () => {
    component.iconName = 'non-existent-icon';
    fixture.detectChanges();

    expect(component.icon).toBe('<p>?</p>');
  });

  it('should use viewBoxSize of 24 for all icons', () => {
    component.iconName = 'plus';
    fixture.detectChanges();

    expect(component.icon).toContain('viewBox="0 0 24 24"');
  });
});
