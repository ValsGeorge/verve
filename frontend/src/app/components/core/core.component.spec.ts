import { ComponentFixture, TestBed } from '@angular/core/testing';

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
});
