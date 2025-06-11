import { Component, inject, OnInit } from '@angular/core';
import { TitleComponent } from "../../components/title/title.component";
import { ComponentsModule } from '../../components/components.module';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserService } from '../../lib/user/user.service';
import { TrpcService } from '../../trpc.service';
import Swal from 'sweetalert2';
import { TRPCClientError } from '@trpc/client';
import { Provider, ProviderSae, User } from 'shared/src/lib/interfaces/bdProcedures';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-form-provider',
  imports: [
    TitleComponent,
    ComponentsModule,
    CommonModule,
    RouterLink
  ],
  templateUrl: './form-provider.component.html'
})
export class FormProviderComponent implements OnInit{

  private trpc = inject(TrpcService);

  timer: any;
  waiting = false;
  search = true;
  email: string | null= null;

  providerForm = new FormGroup({
    provider: new FormControl('' , Validators.required),
    email: new FormControl('' , Validators.required),
    name: new FormControl('')
  });


  providers: ProviderSae[] = []; 

  constructor(
    private userService: UserService,
    private router: Router
  ){}

  ngOnInit(){
    this.getData();

    this.providerForm.get('name')?.valueChanges.subscribe(data => {
      this.setTimer();
    });
  }

  setTimer() {
    if (this.timer) {
      clearTimeout(this.timer);
    }

    this.timer = setTimeout(async () => {
      this.waiting = true;      
      const data = this.providerForm.value;

      if(data.name){
        try {
          const request = await this.trpc.client.procedures.getProvidersFromDB.query({
            name: data.name
          });

          if(request.accomplished){
            console.log("Consulta");            
            this.providers = request.providers;
            this.search = false;
            console.log(request.providers);
          }

          console.log("Listo");
          console.log(data.name);          
        } catch (error) {
          console.log(error);
        }
      }else{
        this.providers = [];
        this.search = true;
        this.providerForm.setValue({
          provider: null,
          email: this.email,
          name: ''
        });
      }

      this.waiting = false;
    }, 500);
  }

  
  async getData(){
    try {
      await this.userService.requestUserData();
      const data = this.userService.getUserData();

      if(data.validSession == true){
        this.providerForm.setValue({
          provider: null,
          email: data.email,
          name: ''
        });
        this.email = data.email;
      }else{
        this.providerForm.setValue({
          provider: null,
          email: null,
          name: ''
        });
      }

      console.log(this.providerForm.value);

      // const request = await this.trpc.client.procedures.getSaeProviders.query();
      // this.providers = request.providers;
      // console.log(request.providers);
      // this.providers = JSON.parse(request.providers);

    } catch (error) {
      console.log(error);
    }
  }

  async providerSearch(){
    const formData = this.providerForm.value;

    if(formData.name){
      try {
        const request = await this.trpc.client.procedures.getProvidersFromDB.query({
          name: formData.name
        });

        if(request.accomplished === true){
          if(request.providers.length > 0){
            this.providers = request.providers;
            this.search = true;
          }else{
            Swal.fire({
              icon: "error",
              title: "Error",
              confirmButtonText: 'Entendido',
              text: "No se encontraron proveedores."
            });
            this.search = false;
          }
          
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

  async providerRequest(){
    const formData = this.providerForm.value;

    let name = null;

    

    if(!formData.provider){
      throw Error;
    }

    const data = 
      {
        provider: formData.provider,
        email: formData.email
      };

    name = this.providers.find(provider => provider.CLAVE === data.provider)?.NOMBRE;

    console.log("data:");
    console.log(data);    
    console.log("name:" + name);

    if(data && data.email && data.provider && name){

      try {
        console.log('Alo');
        const request = await this.trpc.client.procedures.providerVerifyRequest.mutate({
          email: data.email,
          id_sae: data.provider + " ",
          company: name
        });

        if(request.accomplished){
          Swal.fire({
            icon: "success",
            title: request.title,
            text: request.message,
            timer: 10000,
            timerProgressBar: true,
            confirmButtonText: 'Entendido',
          })
          .then(
            () => {
              this.router.navigate(['/waitingVerification']);
            }
          );          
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
    }else{
      alert("a");
    }
  }
}


