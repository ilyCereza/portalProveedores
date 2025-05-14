import { Component, inject } from '@angular/core';
import { ComponentsModule } from '../../components/components.module';
import { Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TrpcService } from '../../trpc.service';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-login',
  imports: [ComponentsModule,
    RouterLink
  ],
  templateUrl: './login.component.html'
})
export class LoginComponent {

  private trpc = inject(TrpcService);

  loginForm = new FormGroup({
    email: new FormControl('', Validators.required),
    password: new FormControl('', Validators.required)
  });

  constructor(private router: Router,
    private cookieService: CookieService
  ) {}

  async tryLogin(){
    console.log("Login attemp");
    const formData = this.loginForm.value;
    
    if(formData.email && formData.password){
        const userData = {
        email: formData.email,
        password: formData.password
      };

      try {
        const request = await this.trpc.client.procedures.loginUser.mutate(userData);
        console.log(request);

        if(request == true){
          // this.router.navigate(['/mailToken']);
          console.log("Login exitoso");
          
          const expirationDate = new Date();
          expirationDate.setMinutes(expirationDate.getMinutes() + 1);

          this.cookieService.set('sessionToken', "toke", expirationDate);

          this.router.navigate(['/provider']);
        }

      } catch (error) {
        console.log(error);
      }
    }else{
      console.log("a");
    }
    
  }

}
