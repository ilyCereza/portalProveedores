import { Component, HostListener } from '@angular/core';

@Component({
  selector: 'app-drawer-toggle',
  templateUrl: './drawer-toggle.component.html'
})
export class DrawerToggleComponent {
  @HostListener('window:resize', [])
  onWindowResize() {
    this.cerrarDrawer();
  }

  cerrarDrawer() {
    const drawerToggle = document.getElementById('drawer-toggle') as HTMLInputElement;
    if (drawerToggle && window.innerWidth < 1024) {
      drawerToggle.checked = false;
    }
  }
}
