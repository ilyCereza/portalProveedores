import { Component, inject, OnInit } from '@angular/core';
import { ComponentsModule } from '../../components/components.module';
import { TrpcService } from '../../trpc.service';
import { CommonModule, Location } from '@angular/common';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';

@Component({
  selector: 'app-mail-token',
  imports: [
    ComponentsModule,
    CommonModule
  ],
  templateUrl: './mail-token.component.html'
})

export class MailTokenComponent implements OnInit{

  private trpc = inject(TrpcService);
  private email = "";
  data = false;

  constructor(private location: Location,
    private router: Router
  ) {}

  ngOnInit() {
    const stateData = this.location.getState() as StateData;

    if (stateData && (stateData as StateData).email) {
      this.email = (stateData as StateData).email;
      this.data = true;
    }
  }

  async sendEmail(){
    try {
            const request = await this.trpc.client.procedures.reSendEmailVerification.mutate({email: this.email});
            console.log(request);
    
            // const users = await this.trpc.client.procedures.findAllUsers.query();
            // console.log(users);
    
            Swal.fire({
              icon: "success",
              title: "Correo reenviado",
              text: "Verifica tu bandeja de entrada.",
              timer: 10000,
              timerProgressBar: true,
              showConfirmButton: false
            }).then(
              (result) => {
                console.log();
                          
            });
    
          } catch (error) {
    
              if (error instanceof Error) {
                Swal.fire({
                  icon: "error",
                  title: "Error",
                  text: error.message || "Algo ha salido mal."
                }).then(
                  (result) => {
                    this.router.navigate(['/Home']);
                  }
                );
              } else {
    
              Swal.fire({
                  icon: "error",
                  title: "Error desconocido",
                  text: "Algo ha salido mal."
                });
              }
          }
  }
  
}

interface StateData {
  email: string;
  // otros campos si es necesario
}