import { Component, inject, OnInit } from '@angular/core';
import { ComponentsModule } from '../../components/components.module';
import { ActivatedRoute, Router } from '@angular/router';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { TrpcService } from '../../trpc.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-verify-token',
  imports: [
    ComponentsModule,
    CommonModule
  ],
  templateUrl: './verify-token.component.html'
})
export class VerifyTokenComponent implements OnInit{

  private trpc = inject(TrpcService);

  token = "";
  state = "Haz click en el boton";
  verified = false;
  passwordChanged = false;

  recoveryForm = new FormGroup({
    password: new FormControl('', Validators.required),
    confirmPassword: new FormControl('', Validators.required)    
  });

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('recovery_token') || "";
  }

  async verifyToken(){
    console.log("Checking token");
    
    try {
      const request = await this.trpc.client.procedures.verifyRecoveryToken.mutate({token: this.token});  
    
      this.verified = request;
      this.state = "Ingresa tu nueva contraseña"
    
    } catch (error) {
        console.log(error);
    }    
  }

  async changePassword(){

    const formData = this.recoveryForm.value;

    if(formData.password && formData.confirmPassword){
      try {
        const request = await this.trpc.client.procedures.changePassword.mutate({
          token: this.token,
          password: formData.password
        });
        console.log(request);

        this.passwordChanged = request;
      } catch (error) {
        console.log(error);
      }
    }

  }

}
