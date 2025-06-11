import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardProviderComponent } from './dashboard-provider/dashboard-provider.component';



@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    DashboardProviderComponent
  ],
  exports: [
    DashboardProviderComponent
  ]
})

export class ProviderModule { }
