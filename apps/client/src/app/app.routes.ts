import { Route } from '@angular/router';
import { RegisterComponent } from './pages/register/register.component';
import { LoginComponent } from './pages/login/login.component';
import { RecoverPasswordComponent } from './pages/recover-password/recover-password.component';

export const appRoutes: Route[] = [
    {path: '', redirectTo: 'login', pathMatch: 'full' },
    {path: 'register', component: RegisterComponent},
    {path: 'login', component: LoginComponent},
    {path: 'recoverPassword', component: RecoverPasswordComponent}
];
