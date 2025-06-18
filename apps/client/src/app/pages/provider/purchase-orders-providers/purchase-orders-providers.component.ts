import { Component, inject, OnInit } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { TRPCClientError } from '@trpc/client';
import { Provider, PurchaseOrder } from 'shared/src/lib/interfaces/bdProcedures';
import Swal from 'sweetalert2';
import { TrpcService } from '../../../trpc.service';
import { CommonModule } from '@angular/common';
import { ComponentsModule } from '../../../components/components.module';
import { UserService } from '../../../lib/user/user.service';

@Component({
  selector: 'app-purchase-orders-providers',
  imports: [
    ComponentsModule,
    CommonModule    
  ],
  templateUrl: './purchase-orders-providers.component.html'
})
export class PurchaseOrdersProvidersComponent implements OnInit {

private trpc = inject(TrpcService);  

  purchaseOrders: PurchaseOrder[] = [];

  page = 1
  pageSize = 5;
  totalPages = 0;
  searching = true;
  timer: any;

  searchOrder = new FormGroup({
    name: new FormControl(''),
  });  

  provider: Provider = {
    id: 0,
    id_sae: null,
    verified: false,
    company: null
  };

  constructor(private userService:  UserService){}
  
  ngOnInit(){
    this.getPurchaseOrders();

    this.searchOrder.get('name')?.valueChanges.subscribe(data => {
      this.setTimer();
    });
  }

  async getProvider(){
    try {
      await this.userService.requestUserData();
      const data = await this.userService.getUserData();

      if(data.validSession && data.provider){
        this.provider = data.provider;

        console.log(this.provider.id_sae);
      }

    } catch (error) {
      console.log("No hay proveedor");
    }
  }

  requestOrders(){
    const data = this.searchOrder.value;    

    if(data.name){
      this.sendOrderRequest(data.name);
    }else{
      this.getPurchaseOrders();      
    }
  }

  setTimer() {
    if (this.timer) {
      clearTimeout(this.timer);
    }

    this.timer = setTimeout(async () => {
      this.searching = true;      
      const data = this.searchOrder.value;
      this.page = 1;

      if(data.name){
        this.sendOrderRequest(data.name);
      }else{
        this.getPurchaseOrders();        
      }

    }, 500);
  }

  async sendOrderRequest(name: string){
    try {
      if(this.provider.id_sae){

        const request = await this.trpc.client.procedures.searchPurchaseOrderFromProvider.mutate({
          customerKey: this.provider.id_sae,
          name: name,
          page: this.page,
          pageSize: this.pageSize
        });

        if(request.accomplished){      
          this.purchaseOrders = request.orders;
          this.totalPages = request.totalPages;
          this.searching = false;
          console.log(request.orders);
        }        
      } 
    } catch (error) {
      console.log(error);
    }    
  }

  async getPurchaseOrders(){
    try {
      await this.getProvider();

      if(this.provider.id_sae){
        this.searching = true;
        this.purchaseOrders = [];

        console.log("Empieza");

        const request = await this.trpc.client.procedures.getPurchaseOrdersFromProvider.query({
          customerKey: this.provider.id_sae,
          page: this.page,
          pageSize: this.pageSize
        });

        console.log("Termina");
        console.log(request.accomplished);

        this.searching = false;

        if(request.accomplished){
          this.purchaseOrders = request.orders;
          this.totalPages = request.totalPages;

          console.log("Ordenes");
          console.log(request.orders);
        }

        return request.orders;        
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

      return error;
    }

    return null;
  }

}
