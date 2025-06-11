import { inject, Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import Swal from 'sweetalert2';
import { TrpcService } from '../../trpc.service';
import { Provider } from 'shared/src/lib/interfaces/bdProcedures';
import { AnyTRPCRouter } from '@trpc/server';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private userDataSubject = new BehaviorSubject<string | null>(null);
  userData$ = this.userDataSubject.asObservable();
  
  private sessionDataSubject = new BehaviorSubject<boolean>(false);
  sessionData$ = this.userDataSubject.asObservable();

  private roleDataSubject = new BehaviorSubject<string | null>(null);
  roleDataSubject$ = this.userDataSubject.asObservable();

  private providerDataSubject = new BehaviorSubject<Provider | null>(null);
  providerDataSubject$ = this.userDataSubject.asObservable();

  private trpc = inject(TrpcService);

  constructor(private cookieService: CookieService) { }

  async requestUserData(){

    try {
      const token = this.cookieService.get('sessionToken');

      const user = await this.trpc.client.procedures.verifyTokenSession.mutate({
        token: token
      });

      this.userDataSubject.next(user.user.email);
      this.sessionDataSubject.next(true);
      this.roleDataSubject.next(user.user.roles.rol);


      if(user.user.providers?.verified !== null){
        this.providerDataSubject.next(user.user.providers);        
      }

    } catch (error) {
      // Swal.fire({
      //   icon: "error",
      //   title: "Error",
      //   text: "Error al validar usuario."
      // });

      this.userDataSubject.next('');
      this.sessionDataSubject.next(false);

      console.log(".");
    }
  }
  
  setUserData(data: string) {
    this.userDataSubject.next(data);
  }

  getUserData() {
    return {
      validSession: this.sessionDataSubject.getValue(),
      email: this.userDataSubject.getValue(),
      role: this.roleDataSubject.getValue(),
      provider: this.providerDataSubject.getValue()
    };
  }

  deleteUserData(){
      this.userDataSubject.next('');
      this.sessionDataSubject.next(false);
      this.roleDataSubject.next('');
      this.providerDataSubject.next(null);
  }

}
