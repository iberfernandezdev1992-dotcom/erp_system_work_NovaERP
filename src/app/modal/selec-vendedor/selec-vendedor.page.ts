import { Component, OnInit, OnDestroy } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { AdministrationService } from 'src/app/service/administration.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-selec-vendedor',
  templateUrl: './selec-vendedor.page.html',
  styleUrls: ['./selec-vendedor.page.scss'],
  standalone: false
})
export class SelecVendedorPage implements OnInit, OnDestroy {

  vendedores: any[] = [];
  vendedorSeleccionado: any = null;
  subs: Subscription[] = [];

  constructor(
    private service: AdministrationService,
    private modalCtrl: ModalController
  ) {}

  ngOnInit() {
    this.loadVendedores();
  }

  ngOnDestroy() {
    this.subs.forEach(s => s.unsubscribe());
  }

 loadVendedores() {
  const sub = this.service.getVendedores().subscribe({
    next: (res: any) => {
      this.vendedores = res.data.filter(
        (u: any) => u.rol === 'vendedor' && u.estado === true
      );
    },
    error: err => console.error('[SelectVendedor] error', err)
  });

  this.subs.push(sub);
}
  seleccionar(vendedor: any) {
    this.vendedorSeleccionado = vendedor;
  }

  confirmar() {
    if (!this.vendedorSeleccionado) return;

    this.modalCtrl.dismiss(
      {
        vendedorId: this.vendedorSeleccionado.id,
        nombre: this.vendedorSeleccionado.name,
        celular: this.vendedorSeleccionado.celular,
        email: this.vendedorSeleccionado.email
      },
      'confirm'
    );
  }

  cancelar() {
    this.modalCtrl.dismiss(null, 'cancel');
  }
}