import { Component, OnInit } from '@angular/core';
import { AlertController, ModalController, ToastController } from '@ionic/angular';

import { CartItem } from '../model/cart-item.model';
import { CartService } from '../services/cart.service';
import { CotizacionService } from '../services/cotizacion.service';
import { SelecVendedorPage } from '../modal/selec-vendedor/selec-vendedor.page';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
  standalone: false
})
export class CartPage implements OnInit {

  cartItems: CartItem[] = [];
  total = 0;

  constructor(
    private cartService: CartService,
    public toast: ToastController,
    private cotizacionService: CotizacionService,
    private modalCtrl: ModalController,
    private alertController: AlertController
  ) { }

  // ======================
  // Ciclo de vida
  // ======================
  ngOnInit() {
    this.loadCart();
  }

  ionViewWillEnter() {
    this.loadCart();
  }

  // ======================
  // Carrito
  // ======================
  loadCart() {
    this.cartItems = this.cartService.getCart();
    this.calculateTotal();
  }

  calculateTotal() {
    this.total = this.cartItems.reduce(
      (sum, item) => sum + Number(item.subtotal),
      0
    );
  }

  increase(item: CartItem) {
    this.cartService.increaseProduct({
      id: item.id,
      name: item.name,
      price: Number(item.price),
      codigos: item.codigos,
      url: item.url
    });
    this.loadCart();
  }

  decrease(item: CartItem) {
    this.cartService.decreaseOrRemoveProduct(item.id);
    this.loadCart();
  }

  async remove(item: CartItem) {
    const alert = await this.alertController.create({
      header: 'Quitar producto',
      message: `¿Eliminar "${item.name}" del carrito?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.cartService.removeProduct(item.id);
            this.loadCart();
          }
        }
      ]
    });

    await alert.present();
  }

  async clearCart() {
    const alert = await this.alertController.create({
      header: 'Vaciar carrito',
      message: '¿Estás seguro de que deseas eliminar todos los productos?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Vaciar',
          role: 'destructive',
          handler: () => {
            this.cartService.clearCart();
            this.loadCart();
          }
        }
      ]
    });

    await alert.present();
  }

  // ======================
  // Flujo cotización
  // ======================
  async confirmarCompra() {
    const alert = await this.alertController.create({
      header: 'Confirmar cotización',
      message: `¿Deseas generar la cotización con ${this.cartItems.length} producto(s)?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Confirmar',
          handler: async () => {
            await this.abrirModalVendedor();
          }
        }
      ]
    });

    await alert.present();
  }

  async abrirModalVendedor() {
    const modal = await this.modalCtrl.create({
      component: SelecVendedorPage,
      componentProps: {
        total: this.total,
        cantidadItems: this.cartItems.length
      }
    });

    await modal.present();

    const { data, role } = await modal.onDidDismiss();

    if (role === 'cancel' || !data) return;

    this.generarCotizacion(data);
  }

  // ======================
  // Crear cotización + WhatsApp
  // ======================
  async generarCotizacion(datosVendedor: any) {

    const payload = this.cartService.buildCotizacion({
      id_vendedor: datosVendedor.vendedorId,
      nombre_empresa: 'Empresa Demo S.R.L.',
      forma_pago: 'Transferencia',
      entrega: '72 hs',
      notas_cliente: 'Generada desde la app'
    });

    this.cotizacionService.crearCotizacion(payload).subscribe({

      next: async (res) => {

        // 1️⃣ Armar mensaje WhatsApp
        const mensaje = this.buildWhatsappMessageSimple(
          res.data?.codigo_cotizacion ?? 'SIN-CODIGO',
          'Not Enterprise',
          'A Coordinar',
          '72 hs'
        );

        // 2️⃣ Mostrar toast (2 segundos)
        const toast = await this.toast.create({
          message: '✅ Cotización enviada',
          duration: 1000,
          position: 'bottom',
          color: 'success'
        });

        await toast.present();

        // 3️⃣ Cuando el toast se cierra → abrir WhatsApp
        await toast.onDidDismiss();
        this.abrirWhatsapp(datosVendedor.celular, mensaje);

        // 4️⃣ Limpiar carrito
        this.cartService.clearCart();
        this.loadCart();
      },

      error: async () => {
        const toast = await this.toast.create({
          message: '❌ Error al generar la cotización',
          duration: 2000,
          position: 'bottom',
          color: 'danger'
        });
        await toast.present();
      }

    });
  }

  // ======================
  // WhatsApp helpers
  // ======================
  private buildWhatsappMessageSimple(
    codigoCotizacion: string,
    nombreEmpresa: string,
    formaPago: string,
    entrega: string
  ): string {

    let msg = `📄 *Nueva cotización*\n\n`;
    msg += `🧾 Código: ${codigoCotizacion}\n`;
    msg += `🏢 Empresa: ${nombreEmpresa}\n\n`;

    msg += `📦 *Detalle del pedido*\n`;

    // this.cartItems.forEach((item, index) => {
    //   msg += `${index + 1}️⃣ ${item.name}\n`;
    //   if (item.codigos) {
    //     msg += `   Código: ${item.codigos}\n`;
    //   }
    //   msg += `   Cantidad: ${item.quantity}\n\n`;
    // });
    this.cartItems.forEach((item, index) => {
      const precioUnitario = Number(item.price);
      const subtotal = precioUnitario * Number(item.quantity);

      msg += `${index + 1}. ${item.name}\n`;

      if (item.codigos) {
        msg += `   Código: ${item.codigos}\n`;
      }
      msg += `   Cantidad: ${item.quantity}\n`;
      msg += `   Precio unitario: Bs.${precioUnitario.toFixed(2)}\n`;
      msg += `   Subtotal: Bs.${subtotal.toFixed(2)}\n\n`;
    });
    // 👇 AGREGÁ ESTO
    msg += `💰 *Total del pedido*\n`;
    msg += `Total: Bs.${this.total.toFixed(2)}\n\n`;
    msg += `📌 *Condiciones*\n`;
    // msg += `• Forma de pago: ${formaPago}\n`;
    msg += `• Entrega: ${entrega}\n\n`;

    msg += `📝 *Nota*\n`;
    msg += `Envía por favor esta nota para que tu atención sea más rápida para la cotización.\n`;

    return msg;
  }

  private abrirWhatsapp(celular: any, mensaje: string) {
    if (!celular) return;

    const telefono = String(celular).replace(/\D/g, '');

    // 👇 Normalización UTF-8
    const mensajeSeguro = mensaje.normalize('NFC');

    const texto = encodeURIComponent(mensajeSeguro);
    const url = `https://wa.me/${telefono}?text=${texto}`;

    window.open(url, '_blank');
  }
}