import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { SelecVendedorPage } from './selec-vendedor.page';

const routes: Routes = [
  {
    path: '',
    component: SelecVendedorPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SelecVendedorPageRoutingModule {}
