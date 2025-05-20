import { inject, Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { TrpcService } from '../trpc.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  private trpc = inject(TrpcService);

  constructor(private cookieService: CookieService, private router: Router) { }

  async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Promise<boolean> {

    const token = this.cookieService.get('sessionToken');


    try {
      const verify = await this.trpc.client.procedures.verifyTokenSession.mutate({
        token: token
      });

      return true;
      
    } catch (error) {
      this.cookieService.delete('sessionToken');
      this.router.navigate(['/home']);
      return false;
    }
  }
}
