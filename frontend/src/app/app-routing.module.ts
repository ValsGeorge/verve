import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BoardAccessGuard } from './guard/board-access.guard';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { CoreComponent } from './components/core/core.component';
import { ProfileComponent } from './components/profile/profile.component';
import { BoardComponent } from './components/board/board.component';
import { AuthGuard } from './guard/auth.guard';
import { LoginGuard } from './guard/login.guard';
import { SettingsComponent } from './components/settings/settings.component';
import { StatisticComponent } from './components/statistic/statistic.component';
import { SecurityComponent } from './components/security/security/security.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';
import { ResetPasswordGuard } from './guard/reset-password.guard';
import { ForgotUsernameComponent } from './components/forgot-username/forgot-username.component';

const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent, canActivate: [LoginGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [LoginGuard] },
  {
    path: 'core/:boardId',
    component: CoreComponent,
    canActivate: [AuthGuard, BoardAccessGuard],
  },
  {
    path: 'boards',
    component: BoardComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'settings',
    component: SettingsComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'profile',
        component: ProfileComponent,
      },
      {
        path: 'statistics',
        component: StatisticComponent,
      },
      {
        path: 'security',
        component: SecurityComponent,
      },
    ],
  },
  {
    path: 'reset-password/:token',
    component: ResetPasswordComponent,
    canActivate: [ResetPasswordGuard],
  },
  {
    path: 'forgot-username',
    component: ForgotUsernameComponent,
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
