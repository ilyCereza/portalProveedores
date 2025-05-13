import { Component, inject } from '@angular/core';
import { TrpcService } from '../../trpc.service';
import { ComponentsModule } from '../../components/components.module';
import { Router, RouterModule } from '@angular/router';
import { FormGroup, FormControl, Validators } from '@angular/forms';

@Component({
  selector: 'app-register',
  imports: [RouterModule, ComponentsModule],
  templateUrl: './register.component.html'
})
export class RegisterComponent {

  private trpc = inject(TrpcService);

  registerForm = new FormGroup({
  email: new FormControl('', Validators.required),
  password: new FormControl('', Validators.required),
  confirmPassword: new FormControl('', Validators.required)
  });

  constructor(private router: Router) {}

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


        
        const users = await this.trpc.client.procedures.findAllUsers.query();
        console.log(users);

        if(request == true){
          // this.router.navigate(['/mailToken']);
          console.log("Registro exitoso");
        }

      } catch (error) {
        console.log(error);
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

}
