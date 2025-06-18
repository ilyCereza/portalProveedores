import { Component, inject, OnInit, AfterViewInit, AfterContentInit } from '@angular/core';
import { TrpcService } from '../../../trpc.service';
import { PurchaseOrder } from 'shared/src/lib/interfaces/bdProcedures';
import { ComponentsModule } from '../../../components/components.module';
import { CommonModule } from '@angular/common';
import { TRPCClientError } from '@trpc/client';
import Swal from 'sweetalert2';
import { FormGroup, FormControl, Validators } from '@angular/forms';

@Component({
  selector: 'app-purchase-orders',
  imports: [
    ComponentsModule,
    CommonModule
  ],
  templateUrl: './purchase-orders.component.html'
})
export class PurchaseOrdersComponent implements OnInit{
  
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

  ngOnInit(){
    this.getPurchaseOrders();

    this.searchOrder.get('name')?.valueChanges.subscribe(data => {
      this.setTimer();
    });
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
          const request = await this.trpc.client.procedures.searchPurchaseOrder.mutate({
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
 
        } catch (error) {
          console.log(error);
        }    
  }

  async getPurchaseOrders(){
    try {

      this.searching = true;
      this.purchaseOrders = [];

      const request = await this.trpc.client.procedures.getPurchaseOrders.query({
        page: this.page,
        pageSize: this.pageSize
      });

      this.searching = false;

      if(request.accomplished){
        this.purchaseOrders = request.orders;
        this.totalPages = request.totalPages;
      }

      return request.orders;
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
  }
}
