import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { TrpcService } from '../../trpc.service';
import { inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})

export class ProviderWaitingGuard implements CanActivate {
  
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

      console.log(verify.user.roles?.rol);

      if(verify.accomplished === true && verify.user.roles?.rol === 'provider' && verify.user.providers?.id_sae !== null && verify.user.providers?.verified === false){
        return true;
      }else{
        this.router.navigate(['']);
        return false;
      }

      
    } catch (error) {
      // this.cookieService.delete('sessionToken');
      this.router.navigate(['']);
      return false;
    }
  }

};
