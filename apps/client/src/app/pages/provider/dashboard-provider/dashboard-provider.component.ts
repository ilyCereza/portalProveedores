import { Component, OnInit } from '@angular/core';
import { ComponentsModule } from '../../../components/components.module';
import { UserService } from '../../../lib/user/user.service';
import { Provider } from 'shared/src/lib/interfaces/bdProcedures';

@Component({
  selector: 'app-dashboard-provider',
  imports: [
    ComponentsModule
  ],
  templateUrl: './dashboard-provider.component.html'
})
export class DashboardProviderComponent implements OnInit {

  provider: Provider = {
    id: 0,
    id_sae: null,
    company: null,
    verified: false
  };

  email = '';

  constructor(
    private userService: UserService
  ) { }  

  ngOnInit(){
    this.getData();
  }

  async getData(){
    try {
      await this.userService.requestUserData();      
      const data = await this.userService.getUserData();

      if(data.validSession && data.provider && data.email){
        this.provider = data.provider;
        this.email = data.email;
      }

      console.log();
    } catch (error) {
      console.log(error);
    }
  }
}
