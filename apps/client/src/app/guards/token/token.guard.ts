import { inject, Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';

@Injectable({
  providedIn: 'root'
})

export class TokenGuard implements CanActivate {
  
  constructor(private CookieService: CookieService, private router: Router) { }

  async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Promise<boolean>{
    try {
      const token = this.CookieService.get('sessionToken');
      if(token){
        this.router.navigate(['']);
        return false;
      }      
    } catch (error) {
      this.router.navigate(['']);
      console.log();
    }

    return true;
  }

};
