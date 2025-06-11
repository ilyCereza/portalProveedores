import { Component, inject, OnInit } from '@angular/core';
import { TrpcService } from '../../../trpc.service';
import { User } from 'shared/src/lib/interfaces/bdProcedures';
import { CommonModule } from '@angular/common';
import { ComponentsModule } from '../../../components/components.module';

@Component({
  selector: 'app-dashboard-admin',
  imports: [
    CommonModule,
    ComponentsModule
  ],
  templateUrl: './dashboard-admin.component.html'
})
export class DashboardAdminComponent implements OnInit {

  private trpc = inject(TrpcService);

  providers: User[] = [];
  requests = 0;


  ngOnInit(){
    this.getData();
  }

  async getData(){
    try {
      const request = await this.trpc.client.procedures.countProvidersRequest.query();

      if(request.accomplished){
        this.requests = request.num;
      }

    } catch (error) {
      console.log(error);
    }
  }

}
