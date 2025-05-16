import { Component, inject, OnInit } from '@angular/core';
import { ComponentsModule } from '../../components/components.module';
import { ActivatedRoute, Router } from '@angular/router';
import { FormGroup, FormControl, Validators, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { TrpcService } from '../../trpc.service';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import { TRPCClientError } from '@trpc/client';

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
  tokenVerified = false;

  passwordVisibility = 0;
  confirmPasswordVisibility = 0;

  srcValues = [
    "eyeOpen.svg",
    "eyeClosed.svg"
  ];

  typeValues = [
    "password",
    "text"
  ];

  passwordMatchValidator: ValidatorFn = (form: AbstractControl): ValidationErrors | null => {
    const group = form as FormGroup;
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;

    if (password && confirmPassword && password !== confirmPassword) {
      return { mismatch: true };
    } else {
      return null;
    }
  };

  recoveryForm = new FormGroup({
      password: new FormControl("", [
      Validators.minLength(8),
      Validators.required,
    ]),
    confirmPassword: new FormControl('', [
      Validators.required,
      Validators.minLength(8)
    ])
  }, { validators: this.passwordMatchValidator });

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('recovery_token') || "";

    this.verifyToken(1);
  }

  async verifyToken(boolean : number){
    console.log("Checking token");
    
    try {
      const request = await this.trpc.client.procedures.verifyRecoveryToken.mutate({token: this.token});  
    
      if(request.accomplished == true){
        if(boolean == 0){
          this.verified = true;
          this.state = "Escribe tu nueva contraseña.";
        }else{
          this.tokenVerified = true;
        }
      }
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
          password: formData.password,
          confirmPassword: formData.confirmPassword
        });

        if(request.status == 'success'){
          this.passwordChanged = true;

          Swal.fire({
            icon: "success",
            title: "Contraseña cambiada",
            text: "Ahora puedes iniciar sesion",
            confirmButtonText: 'Entendido',
            timer: 10000,
            timerProgressBar: true,
          }).then(
            () => {
            this.router.navigate(['/login']);
          });
        }
      } catch (error) {
        if (error instanceof TRPCClientError) {
          Swal.fire({
            icon: "error",
            title: "Error",
            confirmButtonText: 'Entendido',
            text: error.message || "Algo ha salido mal."
          });
        } else {
          Swal.fire({
            icon: "error",
            title: "Error desconocido",
            confirmButtonText: 'Entendido',
            text: "Algo ha salido mal."
          });
        }        
      }
    }
  }

  verifyMinLentgh(field: string): boolean{
    let x = false;
    const value = this.recoveryForm.get(field)?.value || "";
    
    if(value && value.length >= 8){
      x = true;
    }

    return x;
  }

  changeVisibility(visibility: number){
    let x = 0;
    
    if(visibility == 0){
      x = 1;
    }else{
      x = 0;
    }

    return x;
  }
}
