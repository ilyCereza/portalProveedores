import { Route } from '@angular/router';
import { RegisterComponent } from './pages/register/register.component';
import { LoginComponent } from './pages/login/login.component';
import { RecoverPasswordComponent } from './pages/recover-password/recover-password.component';
import { HomeComponent } from './pages/home/home.component';
import { AboutUsComponent } from './pages/about-us/about-us.component';
import { ProviderComponent } from './pages/provider/provider.component';


export const appRoutes: Route[] = [
    {path: '', redirectTo: 'login', pathMatch: 'full' },
    {path: 'register', component: RegisterComponent},
    {path: 'login', component: LoginComponent},
    {path: 'recoverPassword', component: RecoverPasswordComponent},
    {path: 'home', component: HomeComponent},
    {path: 'about-us', component: AboutUsComponent},
    {path: 'provider', component: ProviderComponent}

];
