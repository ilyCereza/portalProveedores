import { Route } from '@angular/router';
import { RegisterComponent } from './pages/register/register.component';
import { LoginComponent } from './pages/login/login.component';
import { RecoverPasswordComponent } from './pages/recover-password/recover-password.component';
import { HomeComponent } from './pages/home/home.component';
import { AboutUsComponent } from './pages/about-us/about-us.component';
import { MailPasswordComponent } from './pages/mail-password/mail-password.component';
import { MailTokenComponent } from './pages/mail-token/mail-token.component';
import { ChangePasswordComponent } from './pages/change-password/change-password.component';
import { VerifyTokenComponent } from './pages/verify-token/verify-token.component';
import { VerifyAccountComponent } from './pages/verify-account/verify-account.component';
import { AuthGuard } from './guards/auth.guard';
import { TokenGuard } from './guards/token/token.guard';
import { FormProviderComponent } from './pages/form-provider/form-provider.component';
import { ListProviderComponent } from './pages/list-provider/list-provider.component';
import { ProviderGuard } from './guards/provider/provider.guard';
import { ProviderVerifiedGuard } from './guards/provider-verified/provider-verified.guard';
import { AdminGuard } from './guards/admin/admin.guard';
import { DashboardProviderComponent } from './pages/provider/dashboard-provider/dashboard-provider.component';
import { DashboardAdminComponent } from './pages/admin/dashboard-admin/dashboard-admin.component';
import { WaitingVerificationComponent } from './pages/provider/waiting-verification/waiting-verification.component';
import { ProviderWaitingGuard } from './guards/provider-guard-waiting/provider-guard-waiting.guard';
import { PurchaseOrdersComponent } from './pages/admin/purchase-orders/purchase-orders.component';
import { PurchaseOrdersProvidersComponent } from './pages/provider/purchase-orders-providers/purchase-orders-providers.component';


export const appRoutes: Route[] = [
  { path: '', component: HomeComponent },
  { path: 'register', component: RegisterComponent, canActivate: [TokenGuard] },
  { path: 'login', component: LoginComponent, canActivate: [TokenGuard] },
  { path: 'recoverPassword', component: RecoverPasswordComponent, canActivate: [TokenGuard] },
  { path: 'about-us', component: AboutUsComponent },
  // { path: 'provider', component: ProviderComponent, canActivate: [AuthGuard]},
  { path: 'mailPassword', component: MailPasswordComponent, canActivate: [TokenGuard] },
  { path: 'mailToken', component: MailTokenComponent, canActivate: [TokenGuard] },
  { path: 'verifyToken', component: VerifyTokenComponent, canActivate: [TokenGuard] },
  { path: 'changePassword', component: ChangePasswordComponent, canActivate: [TokenGuard] },
  { path: 'verifyAccount', component: VerifyAccountComponent, canActivate: [TokenGuard] },
  
  { path: 'formProvider', component: FormProviderComponent, canActivate: [ProviderGuard]},
  { path: 'dashboardProvider', component: DashboardProviderComponent, canActivate: [ProviderVerifiedGuard]},
  { path: 'waitingVerification', component: WaitingVerificationComponent, canActivate: [ProviderWaitingGuard]},
  { path: 'purchaseOrdersProvider', component: PurchaseOrdersProvidersComponent, canActivate: [ProviderVerifiedGuard]},

  { path: 'listProvider', component: ListProviderComponent, canActivate: [AdminGuard]},
  { path: 'dashboardAdmin', component: DashboardAdminComponent, canActivate: [AdminGuard]},
  { path: 'purchaseOrders', component: PurchaseOrdersComponent, canActivate: [AdminGuard]},  

];

