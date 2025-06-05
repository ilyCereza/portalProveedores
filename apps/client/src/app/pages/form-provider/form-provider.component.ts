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

  search = false;

  providerForm = new FormGroup({
    provider: new FormControl('' , Validators.required),
    email: new FormControl('' , Validators.required)
  });

  searchForm = new FormGroup({
    name: new FormControl('' , Validators.required),
  });

  providers: Cliente[] = []; 

  constructor(
    private userService: UserService
  ){}

  ngOnInit(){
    this.getData();
  }

  async getData(){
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

      const request = await this.trpc.client.procedures.getSaeProviders.query();
      this.providers = request.providers;
      console.log(request.providers);
      // this.providers = JSON.parse(request.providers);

    } catch (error) {
      console.log(error);
    }
  }

  async providerSearch(){
    const formData = this.searchForm.value;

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

    let data;

    if(formData.provider){
      data = 
        {
          provider: formData.provider,
          email: formData.email
        };

      name = this.providers[+data.provider-1].NOMBRE;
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


interface Cliente {
  CLAVE: string;
  STATUS: string;
  NOMBRE: string;
  RFC: string;
  CALLE: string;
  NUMINT: string | null;
  NUMEXT: string;
  CRUZAMIENTOS: string | null;
  CRUZAMIENTOS2: string | null;
  COLONIA: string;
  CODIGO: string;
  LOCALIDAD: string;
  MUNICIPIO: string;
  ESTADO: string;
  CVE_PAIS: string;
  NACIONALIDAD: string;
  TELEFONO: string | null;
  CLASIFIC: string;
  FAX: string | null;
  PAG_WEB: string | null;
  CURP: string | null;
  CVE_ZONA: string;
  CON_CREDITO: string;
  DIASCRED: number;
  LIMCRED: number;
  CVE_BITA: string | null;
  ULT_PAGOD: string;
  ULT_PAGOM: number;
  ULT_PAGOF: string;
  ULT_COMPD: string;
  ULT_COMPM: number;
  ULT_COMPF: string;
  SALDO: number;
  VENTAS: number;
  DESCUENTO: string | null;
  TIP_TERCERO: number;
  TIP_OPERA: number;
  CVE_OBS: number;
  CUENTA_CONTABLE: string;
  FORMA_PAGO: number;
  BENEFICIARIO: string;
  TITULAR_CUENTA: string;
  BANCO: string;
  SUCURSAL_BANCO: string;
  CUENTA_BANCO: string;
  CLABE: string;
  DESC_OTROS: string | null;
  IMPRIR: string;
  MAIL: string;
  NIVELSEC: string | null;
  ENVIOSILEN: string;
  EMAILPRED: string | null;
  MODELO: string | null;
  LAT: number;
  LON: number;
  VAL_RFC: number;
  REG_FISC: string | null;
}