import { Component, OnInit } from '@angular/core';
import { AdministrationService } from '../service/administration.service';
import { NavController } from '@ionic/angular';

@Component({
  selector: 'app-mis-solicitudes',
  templateUrl: './mis-solicitudes.page.html',
  styleUrls: ['./mis-solicitudes.page.scss'],
  standalone: false
})
export class MisSolicitudesPage implements OnInit {

  cotizaciones: any[] = [];
  loading = false;
  error = false;

  user: any;

  constructor(
    private adminService: AdministrationService,
    private navCtrl: NavController
  ) {}

  ngOnInit() {
    this.obtenerUsuario();
    this.cargarCotizaciones();
  }

  // ======================
  // Obtener usuario logueado
  // ======================
  obtenerUsuario() {
    const userStorage = localStorage.getItem('user');
    this.user = userStorage ? JSON.parse(userStorage) : null;
  }

  // ======================
  // Cargar cotizaciones del usuario
  // ======================
  cargarCotizaciones(event?: any) {
    if (!this.user?.id) {
      this.error = true;
      event?.target?.complete();
      return;
    }

    this.loading = true;
    this.error = false;

    this.adminService
      .getCotizacionesPorUsuario(this.user.id)
      .subscribe({
        next: (res) => {
          // 👇 soporta res.data o array directo
          this.cotizaciones = res?.data ?? res ?? [];
          this.loading = false;
          event?.target?.complete();
        },
        error: (err) => {
          console.error('Error al cargar cotizaciones', err);
          this.loading = false;
          this.error = true;
          event?.target?.complete();
        }
      });
  }

  // ======================
  // Pull to refresh
  // ======================
  refrescar(event: any) {
    this.cargarCotizaciones(event);
  }

  // ======================
  // Helpers para el template
  // ======================
  getEstadoColor(estado: string): string {
    switch (estado) {
      case 'pendiente':
        return 'warning';
      case 'aprobada':
        return 'success';
      case 'rechazada':
        return 'danger';
      default:
        return 'medium';
    }
  }

  getEstadoTexto(estado: string): string {
    switch (estado) {
      case 'pendiente':
        return 'Pendiente';
      case 'aprobada':
        return 'Aprobada';
      case 'rechazada':
        return 'Rechazada';
      default:
        return estado ?? 'Sin estado';
    }
  }

  // ======================
  // Ver detalle
  // ======================
  verDetalle(id: number) {
    this.navCtrl.navigateForward(`/cotizacion-detalle/${id}`);
  }
}