import { Component, inject, OnInit, AfterViewInit } from '@angular/core';
import { ComponentsModule } from '../../components/components.module';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TrpcService } from '../../trpc.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-verify-account',
  imports: [
    ComponentsModule,
    CommonModule,
    RouterModule
  ],
  templateUrl: './verify-account.component.html'
})
export class VerifyAccountComponent implements OnInit  {
  state = "Presiona el boton";
  verifiedUser = false;
  working = false;
  token = "";

  private trpc = inject(TrpcService);

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('activation_token') || "";
    
  }

  async verifyToken(token: string){

    if(this.working == false){
      this.working = true;

      try {
        const request = await this.trpc.client.procedures.verifyAccount.mutate({
        token: token
        });

        this.verifiedUser = request;
        this.state = "Usuario verificado correctamente";
        
      } catch (error) {
        this.state = "Error durante la verificacion";
        console.log(error);  
      }
    }
  }

}
