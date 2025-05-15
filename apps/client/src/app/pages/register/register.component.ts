import { Component, inject } from '@angular/core';
import { TrpcService } from '../../trpc.service';
import { ComponentsModule } from '../../components/components.module';
import { Router, RouterModule } from '@angular/router';
import { FormGroup, FormControl, Validators, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import { request } from 'http';

@Component({
  selector: 'app-register',
  imports: [
    RouterModule,
    ComponentsModule,
    CommonModule
  ],
  templateUrl: './register.component.html'
})
export class RegisterComponent {

  private trpc = inject(TrpcService);

  constructor(private router: Router) {

  }

  passwordPatternValidator(control: FormControl) {
    const pattern = /^[a-zA-Z0-9]*$/;
    if (control.value && !pattern.test(control.value)) {
      return { invalidPassword: true };
    }
    return null;
  }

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

  registerForm = new FormGroup({
    email: new FormControl('', [
      Validators.required,
      Validators.email
    ]),
    password: new FormControl("", [
      Validators.minLength(8),
      Validators.required,
    ]),
    confirmPassword: new FormControl('', [
      Validators.required,
      Validators.minLength(8)
    ])
  }, { validators: this.passwordMatchValidator });

  async registerUser(){
    const formData = this.registerForm.value;

    if(formData.email && formData.password){
      
      const userData = {
        id_role: 1,
        email: formData.email,
        password: formData.password
      };

      try {
        const request = await this.trpc.client.procedures.insertUser.mutate(userData);
        console.log(request);

        // const users = await this.trpc.client.procedures.findAllUsers.query();
        // console.log(users);

        Swal.fire({
          icon: "success",
          title: request.title,
          text: request.message,
          timer: 10000,
          timerProgressBar: true,
        }).then(
          (result) => {

          this.router.navigate(['/mailToken'], {
          state: {email: userData.email}
          });
                      
        });

      } catch (error) {

          if (error instanceof Error) {
            Swal.fire({
              icon: "error",
              title: "Error",
              text: error.message || "Algo ha salido mal."
            });
          } else {

          Swal.fire({
              icon: "error",
              title: "Error desconocido",
              text: "Algo ha salido mal."
            });
          }
      }
    }
  }

  async createRol(){
    console.log("a");

    const request = await this.trpc.client.procedures.insertRole.mutate({
      rol: "prueba"
    });

    console.log(request);
  }

  async findUsers(){
    console.log("b");

    const request = await this.trpc.client.procedures.findAllUsers.query();

    console.log(request);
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

  get passwordControl() {
    return this.registerForm.get('password');
  }

  verifyMinLentgh(field: string): boolean{
    let x = false;
    const value = this.registerForm.get(field)?.value || "";
    
    if(value && value.length >= 8){
      x = true;
    }

    return x;
  }

  testAlert(){
    Swal.fire({
    title: 'Error!',
    text: 'Do you want to continue',
    icon: 'error',
    confirmButtonText: 'Cool'
    })
  }

}

