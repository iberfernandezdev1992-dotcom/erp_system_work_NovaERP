import { Injectable } from '@angular/core';
import { CartItem } from '../model/cart-item.model';
import { CotizacionPayload } from '../model/cotizacion.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private CART_KEY = 'cart';

  constructor() {}

  // ======================
  // Obtener carrito
  // ======================
  getCart(): CartItem[] {
    const cart = localStorage.getItem(this.CART_KEY);
    return cart ? JSON.parse(cart) : [];
  }

  // ======================
  // Guardar carrito
  // ======================
  private saveCart(cart: CartItem[]): void {
    localStorage.setItem(this.CART_KEY, JSON.stringify(cart));
  }

  // ======================
  // Agregar producto
  // ======================
  addProduct(product: {
    id: any;
    name: string;
    price: number;
    url: any;
    codigos: any;
  }): void {

    const cart = this.getCart();
    const index = cart.findIndex(item => item.id === product.id);

    if (index !== -1) {
      cart[index].quantity += 1;
      cart[index].subtotal = Number(cart[index].quantity * Number(cart[index].price));
    } else {
      const newItem: CartItem = {
        id: product.id,
        name: product.name,
        url: product.url,
        codigos: product.codigos,
        price: Number(product.price),
        quantity: 1,
        subtotal: Number(product.price)
      };
      cart.push(newItem);
    }

    this.saveCart(cart);
  }

  // ======================
  // Restar cantidad
  // ======================
  decreaseProduct(productId: number | string): void {
    const cart = this.getCart();
    const index = cart.findIndex(item => item.id === productId);

    if (index !== -1 && cart[index].quantity > 1) {
      cart[index].quantity--;
      cart[index].subtotal = Number(cart[index].quantity * Number(cart[index].price));
      this.saveCart(cart);
    }
  }

  // ======================
  // Eliminar producto
  // ======================
  removeProduct(productId: number | string): void {
    const cart = this.getCart().filter(item => item.id !== productId);
    this.saveCart(cart);
  }

  // ======================
  // Vaciar carrito
  // ======================
  clearCart(): void {
    localStorage.removeItem(this.CART_KEY);
  }

  // ======================
  // Totales
  // ======================
  getTotalQuantity(): number {
    return this.getCart().reduce((total, item) => total + Number(item.quantity), 0);
  }

  getTotalPrice(): number {
    return this.getCart().reduce(
      (total, item) => total + Number(item.subtotal),
      0
    );
  }

  // ======================
  // Armar cotización (CLAVE)
  // ======================
  buildCotizacion(data: {
    id_vendedor: number;
    nombre_empresa?: string;
    forma_pago?: string;
    entrega?: string;
    descuento?: number;
    notas_cliente?: string;
  }): CotizacionPayload {

    const cart = this.getCart();

    const items = cart.map(item => ({
      producto: item.name,
      cantidad: Number(item.quantity),
      precio_unitario: Number(item.price)
    }));

    // 🔒 BLINDAJE TOTAL DEL SUBTOTAL
    const subTotal = cart.reduce(
      (total, item) => total + Number(item.subtotal),
      0
    );

    return {
      id_vendedor: data.id_vendedor,
      origen: 'app',
      fecha_expiracion: this.getExpirationDate(15),
      nombre_empresa: data.nombre_empresa ?? '',
      sub_total: Number(subTotal.toFixed(2)), // ✅ number real
      descuento: Number(data.descuento ?? 0),
      observaciones: 'Generada desde la app',

      detalle: {
        items,
        condiciones: {
          forma_pago: data.forma_pago,
          entrega: data.entrega
        },
        notas_cliente: data.notas_cliente
      }
    };
  }

  // ======================
  // Fecha expiración helper
  // ======================
  private getExpirationDate(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().split('T')[0];
  }

  // ======================
  // Cantidad de un producto en el carrito
  // ======================
  getProductQuantity(productId: number | string): number {
    const cart = this.getCart();
    const item = cart.find(i => i.id === productId);
    return item ? Number(item.quantity) : 0;
  }

  // ======================
  // Incrementar producto
  // ======================
  increaseProduct(product: {
    id: any;
    name: string;
    price: number;
    url: any;
    codigos: any;
  }) {
    this.addProduct(product);
  }

  // ======================
  // Disminuir producto (si llega a 0 lo elimina)
  // ======================
  decreaseOrRemoveProduct(productId: number | string) {
    const cart = this.getCart();
    const index = cart.findIndex(i => i.id === productId);

    if (index === -1) return;

    if (cart[index].quantity > 1) {
      cart[index].quantity--;
      cart[index].subtotal = Number(cart[index].quantity * Number(cart[index].price));
    } else {
      cart.splice(index, 1);
    }

    this.saveCart(cart);
  }
}