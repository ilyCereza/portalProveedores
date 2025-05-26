import { Component, inject, OnInit } from '@angular/core';
import { TitleComponent } from "../../components/title/title.component";
import { ComponentsModule } from '../../components/components.module';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserService } from '../../lib/user/user.service';
import { TrpcService } from '../../trpc.service';
import Swal from 'sweetalert2';
import { TRPCClientError } from '@trpc/client';

@Component({
  selector: 'app-form-provider',
  imports: [
    TitleComponent,
    ComponentsModule,
    CommonModule
  ],
  templateUrl: './form-provider.component.html'
})
export class FormProviderComponent implements OnInit{

  private trpc = inject(TrpcService);

  providerForm = new FormGroup({
    provider: new FormControl('' , Validators.required),
    email: new FormControl('' , Validators.required)
  });

  providers = [
    {
      name: "Patitos S.A. C.V.",
      id: '0'
    },
    {
      name: "Plasticos S.A. C.V.",
      id: '1'      
    }
  ]; 

  constructor(
    private userService: UserService
  ){}

  ngOnInit(){
    this.getEmail();
  }

  async getEmail(){
    try {
      await this.userService.requestUserData();
      const data = this.userService.getUserData();

      if(data.validSession == true){
        this.providerForm.setValue({
          provider: null,
          email: data.email
        });
      }else{
        this.providerForm.setValue({
          provider: null,
          email: null
        });
      }
      console.log(this.providerForm.value);
    } catch (error) {
      console.log(error);
    }
  }

  async providerRequest(){
    const formData = this.providerForm.value;

    let name = null;

    let data;

    if(formData.provider){
      data = 
        {
          provider: formData.provider,
          email: formData.email
        };

      name = this.providers[+data.provider].name;
    }else{
      alert("xd");
    }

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
    }else{
      alert("a");
    }
  }
}
