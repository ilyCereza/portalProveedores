import { inject, Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import Swal from 'sweetalert2';
import { TrpcService } from '../../trpc.service';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private userDataSubject = new BehaviorSubject<string | null>(null);
  userData$ = this.userDataSubject.asObservable();
  
  private sessionDataSubject = new BehaviorSubject<boolean>(false);
  sessionData$ = this.userDataSubject.asObservable();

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
      email: this.userDataSubject.getValue()
    };
  }

  deleteUserData(){
      this.userDataSubject.next('');
      this.sessionDataSubject.next(false);
  }

}
