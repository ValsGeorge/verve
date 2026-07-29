import { APP_INITIALIZER, NgModule, isDevMode } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { HomeComponent } from './components/home/home.component';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { CoreComponent } from './components/core/core.component';
import { TaskComponent } from './components/task/task.component';
import { PanelComponent } from './components/panel/panel.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { FormsModule } from '@angular/forms';
import { TaskPopUpComponent } from './components/pop-ups/task-pop-up/task-pop-up.component';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { EditTaskDialogComponent } from './components/pop-ups/edit-task-dialog/edit-task-dialog.component';
import { ClickStopPropagationDirective } from './directives/click-stop-propagation.directive';
import { DatePipe } from '@angular/common';
import { CustomDatePipe } from './models/customDate.datepipe';
import { TimerSettingsComponent } from './components/pop-ups/timer-settings/timer-settings.component';
import { TimerComponent } from './components/timer/timer.component';
import { ProfileComponent } from './components/profile/profile.component';
import { ToastComponent } from './components/ui/toast/toast.component';
import { ToastService } from './services/toast/toast.service';
import { ChartModule } from 'primeng/chart';
import { GraphComponent } from './components/graph/graph.component';
import { ChatComponent } from './components/chat/chat.component';
import { SvgComponent } from './components/svg/svg/svg.component';
import { SafeHtmlPipe } from './models/safeHtml.custompipe';
import { MessageOptionsComponent } from './components/message-options/message-options.component';
import { AuthInterceptor } from './interceptor/auth/auth.interceptor';
import { AuthService } from './services/auth/auth.service';
import { BoardComponent } from './components/board/board.component';
import { CreateBoardComponent } from './components/pop-ups/create-board/create-board.component';
import { SettingsComponent } from './components/settings/settings.component';
import { UserInfoComponent } from './components/pop-ups/user-info/user-info.component';
import { ThemeComponent } from './components/pop-ups/theme/theme.component';
import { DialogComponent } from './components/pop-ups/dialog/dialog.component';
import { TextAccentDirective } from './directives/textAccent/text-accent.directive';
import { StatisticComponent } from './components/statistic/statistic.component';
import { CarouselModule } from 'primeng/carousel';
import { CalendarComponent } from './components/calendar/calendar.component';
import { ImageCropperComponent } from './components/image-cropper/image-cropper.component';
import { ImageCropperModule } from 'ngx-image-cropper';
import { BoardTitleNameComponent } from './components/board-title-name/board-title-name.component';
import { LabelsComponent } from './components/labels/labels.component';
import { EditLabelComponent } from './components/labels/edit-label/edit-label.component';
import { CreateLabelComponent } from './components/labels/create-label/create-label.component';
import { ContextDialogComponent } from './components/pop-ups/context-dialog/context-dialog.component';
import { ClickOutsideDirective } from './directives/click-outside.directive';
import { SecurityComponent } from './components/security/security/security.component';
import { ForgotPasswordComponent } from './components/pop-ups/forgot-password/forgot-password.component';
import { ForgotUsernameComponent } from './components/forgot-username/forgot-username.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';
import { RecoverUsernameComponent } from './components/pop-ups/recover-username/recover-username.component';
import { FilterComponent } from './components/pop-ups/filter/filter.component';
import { ActiveFiltersComponent } from './components/active-filters/active-filters.component';
import { DateRangePickerComponent } from './components/date-range-picker/date-range-picker.component';
import { DisplayComponent } from './components/display/display.component';
import { TaskPropertiesPopupComponent } from './components/pop-ups/task-properties-popup/task-properties-popup.component';
import { MembersComponent } from './components/pop-ups/members/members.component';
import { ActivityComponent } from './components/activity/activity.component';
import { ServiceWorkerModule } from '@angular/service-worker';
import { MobileTouchDirective } from './directives/mobile-touch.directive';
import { PlatformService } from './services/platform/platform.service';
import { ModalPanelComponent } from './components/modal-panel/modal-panel.component';
import { MobileNavbarComponent } from './components/mobile-navbar/mobile-navbar.component';
import { EditBoardComponent } from './components/pop-ups/edit-board/edit-board.component';
import { TaskCardComponent } from './components/task-card/task-card.component';
import { CategoryCardComponent } from './components/category-card/category-card.component';

export function initializeAuthFactory(
  authService: AuthService
): () => Promise<void> {
  return () => authService.initializeAuth();
}
@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegisterComponent,
    NavbarComponent,
    HomeComponent,
    CoreComponent,
    TaskComponent,
    PanelComponent,
    TaskPopUpComponent,
    EditTaskDialogComponent,
    ClickStopPropagationDirective,
    CustomDatePipe,
    TimerSettingsComponent,
    TimerComponent,
    ProfileComponent,
    ToastComponent,
    GraphComponent,
    ChatComponent,
    SvgComponent,
    SafeHtmlPipe,
    MessageOptionsComponent,
    BoardComponent,
    CreateBoardComponent,
    SettingsComponent,
    UserInfoComponent,
    ThemeComponent,
    DialogComponent,
    TextAccentDirective,
    StatisticComponent,
    CalendarComponent,
    ImageCropperComponent,
    BoardTitleNameComponent,
    LabelsComponent,
    EditLabelComponent,
    CreateLabelComponent,
    ContextDialogComponent,
    ClickOutsideDirective,
    SecurityComponent,
    ForgotPasswordComponent,
    ForgotUsernameComponent,
    ResetPasswordComponent,
    RecoverUsernameComponent,
    FilterComponent,
    ActiveFiltersComponent,
    DateRangePickerComponent,
    DisplayComponent,
    TaskPropertiesPopupComponent,
    MembersComponent,
    ActivityComponent,
    MobileTouchDirective,
    ModalPanelComponent,
    MobileNavbarComponent,
    EditBoardComponent,
    TaskCardComponent,
    CategoryCardComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    HttpClientModule,
    BrowserAnimationsModule,

    DragDropModule,
    FormsModule,
    DialogModule,
    ButtonModule,
    ChartModule,
    CarouselModule,
    ImageCropperModule,
    ServiceWorkerModule.register('ngsw-worker.js', {
      enabled: !isDevMode(),
      // Register the ServiceWorker as soon as the application is stable
      // or after 30 seconds (whichever comes first).
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
  providers: [
    DatePipe,
    ToastService,
    AuthService,
    PlatformService,
    {
      provide: APP_INITIALIZER,
      useFactory: initializeAuthFactory,
      deps: [AuthService],
      multi: true,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true,
    },
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
