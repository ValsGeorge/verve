import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CoreComponent } from './core.component';
import { NavbarComponent } from '../navbar/navbar.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { DragDropModule } from '@angular/cdk/drag-drop';

import { PanelComponent } from '../panel/panel.component';
import { TaskComponent } from '../task/task.component';
import { TaskPropertiesPopupComponent } from '../pop-ups/task-properties-popup/task-properties-popup.component';
import { EditTaskDialogComponent } from '../pop-ups/edit-task-dialog/edit-task-dialog.component';
import { UserInfoComponent } from '../pop-ups/user-info/user-info.component';
import { BoardComponent } from '../board/board.component';
import { SvgComponent } from '../svg/svg/svg.component';
import { PipeTransform } from '@angular/core';
import { Pipe } from '@angular/core';
import { TimerComponent } from '../timer/timer.component';
import { ChatComponent } from '../chat/chat.component';
import { TimerSettingsComponent } from '../pop-ups/timer-settings/timer-settings.component';
import { DialogComponent } from '../pop-ups/dialog/dialog.component';
import { DialogModule } from 'primeng/dialog';
import { ActiveFiltersComponent } from '../active-filters/active-filters.component';
import { ContextDialogComponent } from '../pop-ups/context-dialog/context-dialog.component';
import { FilterComponent } from '../pop-ups/filter/filter.component';
import { DisplayComponent } from '../display/display.component';
// Create a mock SafeHtml pipe as it's needed in the template
@Pipe({ name: 'safeHtml' })
class MockSafeHtmlPipe implements PipeTransform {
  transform(value: any): any {
    return value;
  }
}

describe('CoreComponent', () => {
  let component: CoreComponent;
  let fixture: ComponentFixture<CoreComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [
        CoreComponent,
        NavbarComponent,
        PanelComponent,
        TaskComponent,
        TimerComponent,
        ChatComponent,
        TimerSettingsComponent,
        DialogComponent,
        ActiveFiltersComponent,
        ContextDialogComponent,
        FilterComponent,
        DisplayComponent,
        TaskPropertiesPopupComponent,
        EditTaskDialogComponent,
        UserInfoComponent,
        BoardComponent,
        SvgComponent,
        MockSafeHtmlPipe,
      ],
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        DialogModule,
        FormsModule,
        DragDropModule,
      ],
    });
    fixture = TestBed.createComponent(CoreComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render navbar component', () => {
    const navbar = fixture.debugElement.query(By.css('app-navbar'));
    expect(navbar).toBeTruthy();
  });

  it('should render panel component', () => {
    const panel = fixture.debugElement.query(By.css('app-panel'));
    expect(panel).toBeTruthy();
  });

  it('should render task component', () => {
    const task = fixture.debugElement.query(By.css('app-task'));
    expect(task).toBeTruthy();
  });

  it('should have proper layout structure', () => {
    // Main container
    const mainContainer = fixture.debugElement.query(By.css('.body'));
    expect(mainContainer).toBeTruthy();
    expect(mainContainer.classes['flex']).toBeTruthy();
    expect(mainContainer.classes['flex-col']).toBeTruthy();
    expect(mainContainer.classes['w-screen']).toBeTruthy();
    expect(mainContainer.classes['h-screen']).toBeTruthy();

    // Content row
    const contentRow = fixture.debugElement.query(By.css('.flex.flex-row'));
    expect(contentRow).toBeTruthy();

    // Panel section
    const sidePanel = fixture.debugElement.query(By.css('.side-panel'));
    expect(sidePanel).toBeTruthy();
    expect(sidePanel.classes['w-[240px]']).toBeTruthy();

    // Task section
    const taskSection = fixture.debugElement.query(By.css('.todos'));
    expect(taskSection).toBeTruthy();
    expect(taskSection.classes['flex-1']).toBeTruthy();
    expect(taskSection.classes['overflow-hidden']).toBeTruthy();
  });

  it('should position components correctly in the DOM', () => {
    const elements = fixture.debugElement.queryAll(By.css('*'));

    // Find indices of key components
    const navbarIndex = elements.findIndex((el) => el.name === 'app-navbar');
    const panelIndex = elements.findIndex((el) => el.name === 'app-panel');
    const taskIndex = elements.findIndex((el) => el.name === 'app-task');

    // Verify navbar comes before panel and task
    expect(navbarIndex).toBeLessThan(panelIndex);
    expect(navbarIndex).toBeLessThan(taskIndex);

    // Verify panel and task are at the same level (siblings)
    const panelParent = elements[panelIndex].parent;
    const taskParent = elements[taskIndex].parent;

    expect(panelParent?.parent).toEqual(taskParent?.parent);
  });
});
