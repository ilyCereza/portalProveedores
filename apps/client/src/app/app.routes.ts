import { Route } from '@angular/router';
import { RegisterComponent } from './pages/register/register.component';
import { LoginComponent } from './pages/login/login.component';
import { RecoverPasswordComponent } from './pages/recover-password/recover-password.component';
import { HomeComponent } from './pages/home/home.component';
import { AboutUsComponent } from './pages/about-us/about-us.component';
import { ProviderComponent } from './pages/provider/provider.component';
import { MailPasswordComponent } from './pages/mail-password/mail-password.component';
import { MailTokenComponent } from './pages/mail-token/mail-token.component';
import { ChangePasswordComponent } from './pages/change-password/change-password.component';
import { VerifyTokenComponent } from './pages/verify-token/verify-token.component';
import { VerifyAccountComponent } from './pages/verify-account/verify-account.component';
import { AuthGuard } from './guards/auth.guard';

export const appRoutes: Route[] = [
  { path: '', component: HomeComponent },
  { path: 'home', component: HomeComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: 'recoverPassword', component: RecoverPasswordComponent },
  { path: 'about-us', component: AboutUsComponent },
  { path: 'provider', component: ProviderComponent, canActivate: [AuthGuard]},
  { path: 'mailPassword', component: MailPasswordComponent },
  { path: 'mailToken', component: MailTokenComponent },
  { path: 'verifyToken', component: VerifyTokenComponent },
  { path: 'changePassword', component: ChangePasswordComponent },
  { path: 'verifyAccount', component: VerifyAccountComponent },
  { path: '', redirectTo: '/home', pathMatch: 'full'}
];
