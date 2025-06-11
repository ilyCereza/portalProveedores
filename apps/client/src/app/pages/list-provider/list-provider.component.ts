import { Component, inject, OnInit } from '@angular/core';
import { TrpcService } from '../../trpc.service';
import Swal from 'sweetalert2';
import { TRPCClientError } from '@trpc/client';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ComponentsModule } from "../../components/components.module";
import { User } from 'shared/src/lib/interfaces/bdProcedures';

@Component({
  imports: [
    CommonModule,
    ComponentsModule,
],
  templateUrl: './list-provider.component.html'
})
export class ListProviderComponent implements OnInit {

  private trpc = inject(TrpcService);

  pageProviders = 1;
  pageRequests = 1;
  pageSize = 4;

  get paginatedProviders() {
    const start = (this.pageProviders - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.approvedProviders.slice(start, end);
  }

  get paginatedRequests() {
    const start = (this.pageRequests - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.providersRequests.slice(start, end);
  }

  get totalPagesProviders() {
    return Math.ceil(this.approvedProviders.length / this.pageSize);
  }

  get totalPagesRequests() {
    return Math.ceil(this.providersRequests.length / this.pageSize);
  }


  providers: user[] = [];

  providersRequests: User[] = []; 
  approvedProviders: User[] = [];

  constructor(
    private router: Router,
  ){}

  ngOnInit(){
    this.getProviders();
  }

  async getProviders(){
    try {
      const request = await this.trpc.client.procedures.getAllProviders.query();

      if(request.accomplished){
        this.providers = request.providers;

        this.approvedProviders = this.providers.filter(provider => provider.providers.verified === true);
        this.providersRequests = request.providers.filter(provider => provider.providers.verified === false && provider.providers.id_sae !== null);
      
        console.log(this.approvedProviders);
        console.log(this.providersRequests);        
      }

    } catch (error) {
      console.log(error);
    }
  }

  async approveProvider(email: string){
    try {
      const request = await this.trpc.client.procedures.approveProvider.mutate({
        email: email
      });

      if(request.accomplished){
        Swal.fire({
          icon: "success",
          title: request.title,
          text: request.message,
          timer: 10000,
          timerProgressBar: true,
          confirmButtonText: 'Entendido',
          }).then(
            () => {
            const url = this.router.url;
            this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
              this.router.navigate([url]);
            });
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

  }

  async deleteProvider (email: string){
    try {
      const request = await this.trpc.client.procedures.deleteProviderRequest.mutate({
        email: email
      });

      if(request.accomplished){
        Swal.fire({
          icon: "success",
          title: 'Solicitud eliminada',
          text: 'Notificar al usuario para una nueva verificacion.',
          timer: 10000,
          timerProgressBar: true,
          confirmButtonText: 'Entendido',
        }).then(
          () => {
            this.router.navigate(['/listProvider']);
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
  }

}

interface provider{
  id: number,
  id_sae: string | null,
  company: string | null,
  verified: boolean
}

interface user{
  id: number,
  email: string,
  providers: provider
}