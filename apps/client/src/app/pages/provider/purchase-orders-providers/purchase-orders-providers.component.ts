import { Component, inject, OnInit } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { TRPCClientError } from '@trpc/client';
import { Provider, PurchaseOrder } from 'shared/src/lib/interfaces/bdProcedures';
import Swal from 'sweetalert2';
import { TrpcService } from '../../../trpc.service';
import { CommonModule } from '@angular/common';
import { ComponentsModule } from '../../../components/components.module';
import { UserService } from '../../../lib/user/user.service';
import { z } from 'zod';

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
  received = false;
  actuallyDate = new Date();
  date = new Date(this.actuallyDate.getFullYear(), this.actuallyDate.getMonth(), 1);
  actuallyYear = this.actuallyDate.getFullYear();

  months = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre"
  ];

  yearsRange: number[] = [];

  searchOrder = new FormGroup({
    name: new FormControl(''),
    receive: new FormControl('false'),
    year: new FormControl(2000),
    month: new FormControl(1)
  });

  provider: Provider = {
    id: 0,
    id_sae: null,
    verified: false,
    company: null
  };

  constructor(private userService:  UserService){}

  ngOnInit(){

    for (let j = this.actuallyYear - 5; j <= this.actuallyYear; j++) {
      this.yearsRange.push(j);
    }

    this.getPurchaseOrders();

    this.searchOrder.valueChanges.subscribe(data => {
      this.received = this.searchOrder.value.receive?.toLowerCase() === "true";

      const values = this.searchOrder.value;

      if(values.month && values.year){
        this.date = new Date (values.year, values.month, 1);
      }

      this.setTimer();
    });

  }

  async getProvider(){
    try {
      await this.userService.requestUserData();
      const data = await this.userService.getUserData();

      if(data.validSession && data.provider){
        this.provider = data.provider;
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

  formatDate(fechaStr: string | null){

    if(fechaStr != null){
      const date = new Date(fechaStr);

      return date.toLocaleString('es-ES', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
      });
    }else{
      return null;
    }

  }

  async sendOrderRequest(name: string){
    try {
      if(this.provider.id_sae && this.date){

        const request = await this.trpc.client.procedures.searchPurchaseOrderFromProvider.mutate({
          customerKey: this.provider.id_sae,
          name: name,
          page: this.page,
          pageSize: this.pageSize,
          received: this.received,
          date: this.date.getTime()
        });

        if(request.accomplished){
          this.purchaseOrders = request.orders;

          this.purchaseOrders = this.purchaseOrders.map(order => ({
            ...order,
            FECHA_PAG: this.formatDate(order.FECHA_PAG),
            FECHA_REC: this.formatDate(order.FECHA_REC)
          }));

          this.totalPages = request.totalPages;
          this.searching = false;
        }
      }
    } catch (error) {
      console.log(error);
    }
  }

  async getPurchaseOrders(){
    try {
      await this.getProvider();

      if(this.provider.id_sae && this.date){
        this.searching = true;
        this.purchaseOrders = [];

        const request = await this.trpc.client.procedures.getPurchaseOrdersFromProvider.query({
          customerKey: this.provider.id_sae,
          page: this.page,
          pageSize: this.pageSize,
          received: this.received,
          date: this.date.getTime()
        });

        this.searching = false;

        if(request.accomplished){
          this.purchaseOrders = request.orders;
          this.totalPages = request.totalPages;

          this.purchaseOrders = this.purchaseOrders.map(order => ({
            ...order,
            FECHA_PAG: this.formatDate(order.FECHA_PAG),
            FECHA_REC: this.formatDate(order.FECHA_REC)
          }));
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
