import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SelecVendedorPageRoutingModule } from './selec-vendedor-routing.module';

import { SelecVendedorPage } from './selec-vendedor.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SelecVendedorPageRoutingModule
  ],
  declarations: [SelecVendedorPage]
})
export class SelecVendedorPageModule {}
