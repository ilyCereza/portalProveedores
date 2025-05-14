import { Component } from '@angular/core';

@Component({
  selector: 'app-drawer-side',
  templateUrl: './drawer-side.component.html'
})
export class DrawerSideComponent {
  cerrarDrawer() {
    const drawerToggle = document.getElementById('drawer-toggle') as HTMLInputElement;
    if (drawerToggle && window.innerWidth < 1024) {
      drawerToggle.checked = false;
    }
  }
}
