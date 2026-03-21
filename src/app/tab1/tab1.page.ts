import { Component, OnInit, ViewChild, AfterViewInit, NgZone, OnDestroy } from '@angular/core';
import { AlertController, IonInfiniteScroll, ModalController, IonContent, LoadingController, NavController } from '@ionic/angular';
import { AdministrationService } from '../service/administration.service';
import { ImageModalPage } from '../gallery/image-modal/image-modal.page';
import { Subscription } from 'rxjs';
import { SQLiteService } from '../service/sqlite.service';
import { CartService } from '../services/cart.service';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
interface Vendedor {
  id: number;
  name: string;
  email: string;
  rol: string | null;
  celular?: string;
}

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: false,
})
export class Tab1Page implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild(IonInfiniteScroll) infiniteScroll: IonInfiniteScroll | any;
  @ViewChild('content', { static: false }) content: IonContent | any;

  productos: any[] = [];
  productosFiltrados: any[] = [];
  productosSQL: any[] = [];
  page: number = 1;
  totalPages: number = 1;
  searchTerm: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  loading: boolean = false;
  userKey: any | null;
  esInvitado: boolean = false;
  vendedores: Vendedor[] = [];
  soloVendedores: Vendedor[] = [];
  private subs: Subscription[] = [];

  showInfiniteScroll: boolean = true;
  workOnline: boolean = true;
  busquedaActivaOffline: boolean = false;
  cartQuantity: number = 0;
  cartHasItems: boolean = false;
  user: any;
  constructor(
    private service: AdministrationService,
    private loadingCtrl: LoadingController,
    private modalCtrl: ModalController,
    public alertController: AlertController,
    private zone: NgZone,
    public nav: NavController,
    private sqliteService: SQLiteService,
    private cartService: CartService   // 👈 AQUI

  ) { }

  ngOnInit() {
    const savedMode = localStorage.getItem('workOnline');
    this.workOnline = savedMode ? savedMode === 'true' : true;
  }

  ngAfterViewInit() {
    this.enableInfiniteScroll();
  }

  async ionViewWillEnter() {
    const storedUser = localStorage.getItem('user');
    this.user = storedUser ? JSON.parse(storedUser) : null;
    console.log("tokeee", this.user);

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    this.esInvitado = ['invitado', 'app_cliente'].includes(user.rol);

    console.log('ROL DEL USUARIO:', user.rol);
    console.log('¿ES INVITADO?:', this.esInvitado);
    this.resetProductos();

    this.checkCartStatus(); // 👈 AQUI
    const savedMode = localStorage.getItem('workOnline');
    this.workOnline = savedMode ? savedMode === 'true' : true;

    if (this.workOnline) {
      this.loadProductos(this.page);
      this.loadVendedores();
    } else {
      await this.initSQLiteAndLoad();
    }

    // Reiniciar infinite scroll
    this.showInfiniteScroll = false;
    setTimeout(() => this.showInfiniteScroll = true, 50);
  }

  ngOnDestroy() {
    this.subs.forEach(sub => sub.unsubscribe());
  }
  // ===================== 🔹 SQLITE OFFLINE =====================
  private async initSQLiteAndLoad() {
    try {
      const db = await this.sqliteService.init();

      // 👉 cargar productos normalmente
      await this.loadProductosSQLite(db);

      // 👉 imprimir todos los registros de la tabla productos
      const res = await db.query('SELECT * FROM productos');
      console.log('📦 Productos en SQLite:', res.values);

    } catch (err) {
      console.error('[SQLite] Error inicializando DB en Tab1', err);
    }
  }


  private async convertFileToBase64(fileName: string): Promise<string> {
    try {
      const file = await Filesystem.readFile({
        path: `productos/${fileName}`,
        directory: Directory.Data
      });
      return `data:image/jpeg;base64,${file.data}`;
    } catch (err) {
      console.error('[Filesystem] Error leyendo archivo:', fileName, err);
      return '';
    }
  }

  // private async loadProductosSQLite(db: any, page: number = 1, perPage: number = 24) {
  //   try {
  //     const offset = (page - 1) * perPage;
  //     const res = await db.query(
  //       'SELECT * FROM productos ORDER BY nombre ASC LIMIT ? OFFSET ?',
  //       [perPage, offset]
  //     );
  //     const productosPage = res.values ?? [];

  //     for (const p of productosPage) {
  //       p.galeria = [{ src: '', title: p.nombre }];
  //       if (p.imagen) {
  //         const fileName = p.imagen.split('/').pop();
  //         if (fileName) p.galeria[0].src = await this.convertFileToBase64(fileName);
  //       }
  //     }

  //     if (page === 1) this.productosSQL = [...productosPage];
  //     else this.productosSQL.push(...productosPage);

  //     this.productosFiltrados = [...this.productosSQL];
  //   console.log('[SQLite] Productos procesados:', this.productosFiltrados);

  //     if (productosPage.length < perPage && this.infiniteScroll) {
  //       this.infiniteScroll.disabled = true;
  //     }
  //         console.log('[SQLite] Productos cargados desde Tab1:', this.productosSQL);

  //   } catch (err) {
  //     console.error('[SQLite] Error leyendo productos:', err);
  //   }
  // }




  // ===================== 🔹 ONLINE =====================

  private async loadProductosSQLite(db: any, page: number = 1, perPage: number = 24) {
    try {
      const offset = (page - 1) * perPage;

      // 1️⃣ Traer productos paginados
      const res = await db.query(
        'SELECT * FROM productos ORDER BY nombre ASC LIMIT ? OFFSET ?',
        [perPage, offset]
      );
      const productosPage = res.values ?? [];

      if (!productosPage.length) return;

      // 2️⃣ Obtener IDs de estos productos
      const ids = productosPage.map((p: { id: any }) => p.id);

      // 3️⃣ Traer todas las galerías de estos productos en una sola consulta
      let galerias: any[] = [];
      if (ids.length) {
        const galeriaRes = await db.query(
          `SELECT * FROM producto_galeria WHERE producto_id IN (${ids.map(() => '?').join(',')})`,
          ids
        );
        galerias = galeriaRes.values ?? [];
      }

      // 4️⃣ Asociar imágenes y convertir a Base64
      for (const p of productosPage) {
        // Galería
        const galeriaProducto = galerias
          .filter(g => g.producto_id === p.id)
          .map(g => ({
            id: g.id,
            title: g.title,
            description: g.description,
            src: g.local_path ?? g.src
          }));

        // Convertir imágenes de la galería a Base64 si son locales
        for (const g of galeriaProducto) {
          if (g.src?.startsWith('file://')) {
            const fileName = g.src.split('/').pop();
            if (fileName) {
              g.src = await this.convertFileToBase64(fileName);
            }
          }
        }

        p.galeria = galeriaProducto;

        // Imagen principal
        if (p.imagen?.startsWith('file://')) {
          const fileName = p.imagen.split('/').pop();
          if (fileName) {
            p.imagen = await this.convertFileToBase64(fileName);
          }
        }
      }

      // 5️⃣ Guardar productos en arrays
      if (page === 1) {
        this.productosSQL = [...productosPage];
      } else {
        this.productosSQL.push(...productosPage);
      }

      this.productosFiltrados = [...this.productosSQL];

      console.log('[SQLite] Productos procesados con galería y Base64 (paginados):');
      console.dir(this.productosFiltrados, { depth: null });

      // 6️⃣ Deshabilitar infinite scroll si no hay más productos
      if (productosPage.length < perPage && this.infiniteScroll) {
        this.infiniteScroll.disabled = true;
      }

    } catch (err) {
      console.error('[SQLite] Error leyendo productos con Base64:', err);
    }
  }






  async loadProductos(page: number, event?: any) {
    if (this.loading) return;
    this.loading = true;

    let loader: HTMLIonLoadingElement | null = null;
    if (page === 1 && !event) {
      loader = await this.loadingCtrl.create({ message: 'Cargando productos...', spinner: 'crescent' });
      await loader.present();
    }

    const sub = this.service.getDatosProductos(page, this.searchTerm, this.sortDirection).subscribe({
      next: (res: any) => {
        if (page === 1) this.productos = [...res.data.data];
        else this.productos.push(...res.data.data);

        this.productosFiltrados = [...this.productos];
        this.totalPages = res.data.last_page;

        if (this.infiniteScroll) {
          this.infiniteScroll.disabled = this.page >= this.totalPages;
        }

        event?.target.complete();
        loader?.dismiss();
        this.loading = false;
      },
      error: err => {
        event?.target.complete();
        loader?.dismiss();
        this.loading = false;
      }
    });

    this.subs.push(sub);
  }

  loadVendedores() {
    const sub = this.service.getVendedores().subscribe({
      next: (res: any) => {
        this.vendedores = res.data;
        this.soloVendedores = this.vendedores.filter(u => u.rol === 'vendedor');
      },
      error: err => console.error('[Tab1] loadVendedores - error', err)
    });
    this.subs.push(sub);
  }

  // ===================== 🔹 SCROLL / SEARCH =====================
  async loadMore(event: any) {
    if (this.loading) {
      event.target.complete();
      return;
    }

    if (!this.workOnline && this.busquedaActivaOffline) {
      event.target.disabled = true;
      event.target.complete();
      return;
    }

    this.page++;

    if (this.workOnline) {
      if (this.page > this.totalPages) {
        event.target.disabled = true;
        event.target.complete();
        return;
      }
      this.loadProductos(this.page, event);
    } else {
      const db = await this.sqliteService.init();
      await this.loadProductosSQLite(db, this.page);
      event.target.complete();
    }
  }

  filtrarProductos(event: any) {
    const valor = event.target.value?.toLowerCase() || '';
    this.productosFiltrados = !valor.trim()
      ? [...(this.workOnline ? this.productos : this.productosSQL)]
      : (this.workOnline ? this.productos : this.productosSQL).filter(p =>
        p.nombre.toLowerCase().includes(valor) ||
        p.descripcion.toLowerCase().includes(valor)
      );
  }

  async buscarDesdeBoton() {
    if (this.workOnline) {
      this.resetProductos();
      this.loadProductos(this.page);
      this.busquedaActivaOffline = false;
      this.enableInfiniteScroll();
    } else {
      if (!this.searchTerm.trim()) {
        this.busquedaActivaOffline = false;
        await this.initSQLiteAndLoad();
        this.enableInfiniteScroll();
      } else {
        this.busquedaActivaOffline = true;
        await this.buscarOfflineSimple(this.searchTerm);
        if (this.infiniteScroll) this.infiniteScroll.disabled = true;
      }
    }
  }

  private async buscarOfflineSimple(term: string) {
    try {
      console.log('[SQLite] Iniciando búsqueda offline para:', term);

      const db = await this.sqliteService.init();
      const likeTerm = `%${term}%`;

      // 1️⃣ Buscar productos que coincidan
      const query = `
      SELECT * FROM productos 
      WHERE nombre LIKE ? OR codigos LIKE ? OR descripcion LIKE ?
      ORDER BY nombre ASC;
    `;
      const result = await db.query(query, [likeTerm, likeTerm, likeTerm]);
      const encontrados = result.values ?? [];

      console.log('[SQLite] Productos encontrados:', encontrados.length);

      if (!encontrados.length) {
        this.productosFiltrados = [];
        return;
      }

      // 2️⃣ Obtener IDs de los productos encontrados
      const ids = encontrados.map((p: any) => p.id);
      console.log('[SQLite] IDs de productos encontrados:', ids);

      // 3️⃣ Traer todas las galerías de estos productos
      const galeriaRes = await db.query(
        `SELECT * FROM producto_galeria WHERE producto_id IN (${ids.map(() => '?').join(',')})`,
        ids
      );
      const galerias = galeriaRes.values ?? [];
      console.log('[SQLite] Total imágenes de galería encontradas:', galerias.length);

      // 4️⃣ Asociar galería a cada producto
      for (const p of encontrados) {
        // Galería
        const galeriaProducto = galerias
          .filter(g => g.producto_id === p.id)
          .map(g => ({
            id: g.id,
            title: g.title,
            description: g.description,
            src: g.local_path ?? g.src
          }));
        p.galeria = galeriaProducto.length ? galeriaProducto : [{ src: '', title: p.nombre }];

        // Imagen principal
        if (p.imagen) {
          const fileName = p.imagen.split('/').pop();
          if (fileName) {
            p.imagen = await this.convertFileToBase64(fileName);
          }
        }

        // Opcional: convertir imágenes locales de la galería a Base64
        for (const g of p.galeria) {
          if (g.src?.startsWith('file://')) {
            const fileName = g.src.split('/').pop();
            if (fileName) {
              g.src = await this.convertFileToBase64(fileName);
            }
          }
        }
      }

      this.productosFiltrados = encontrados;

      // 🔹 Imprimir productos completos con toda su estructura
      console.log('[SQLite] Productos filtrados con galería listos:');
      console.dir(this.productosFiltrados, { depth: null });

      // También se puede usar JSON si quieres un log más limpio
      // console.log(JSON.stringify(this.productosFiltrados, null, 2));

    } catch (err) {
      console.error('[SQLite] Error en buscarOfflineSimple con galería', err);
      this.productosFiltrados = [];
    }
  }





  resetBusqueda() {
    this.searchTerm = '';
    this.busquedaActivaOffline = false;
    this.buscarDesdeBoton();
  }

  private resetProductos() {
    this.page = 1;
    this.totalPages = 1;
    this.productos = [];
    this.productosSQL = [];
    this.productosFiltrados = [];
  }

  private enableInfiniteScroll() {
    if (this.infiniteScroll) this.infiniteScroll.disabled = false;
  }

  // ===================== 🔹 MODAL / WHATSAPP =====================
  async openModal(producto: any, event: Event) {
    console.log("dato pasado al modal", producto);
    event.stopPropagation();

    const modal = await this.modalCtrl.create({
      component: ImageModalPage,
      componentProps: { producto },
      // breakpoints: [0, 1],          // 0 = cerrado, 1 = pantalla completa
      // initialBreakpoint: 1,         // se abre en pantalla completa
      // backdropDismiss: true,        // opcional, cerrar tocando afuera
      // cssClass: 'full-modal'        // clase personalizada si quieres
    });

    await modal.present();
  }

  async abrirWhatsApp(producto: any, filtro: string = '') {
    const vendedoresFiltrados = this.soloVendedores.filter(v =>
      v.name.toLowerCase().includes(filtro.toLowerCase())
    );

    if (!vendedoresFiltrados.length) {
      const alertNoVendedores = await this.alertController.create({
        header: 'No hay vendedores disponibles',
        buttons: ['OK']
      });
      await alertNoVendedores.present();
      return;
    }

    const inputs = vendedoresFiltrados.map((v, i) => ({
      name: 'vendedor',
      type: 'radio' as const,
      label: v.name,
      value: v.id.toString(),
      checked: i === 0
    }));

    const alert = await this.alertController.create({
      header: 'Selecciona vendedor y cantidad',
      inputs,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Enviar',
          handler: (data) => {
            const vendedorSeleccionado = this.vendedores.find(v => v.id == +data);
            if (!vendedorSeleccionado) return;
            this.pedirCantidadYEnviar(producto, vendedorSeleccionado);
          }
        }
      ]
    });

    await alert.present();
  }

  async pedirCantidadYEnviar(producto: any, vendedor: any) {
    const alert = await this.alertController.create({
      header: 'Cantidad',
      inputs: [{ name: 'cantidad', type: 'number', placeholder: 'Ingrese la cantidad', min: 1, value: 1 }],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Enviar',
          handler: (data: any) => {
            const cantidad = data.cantidad || 1;
            const telefono = vendedor.celular;
            const mensaje = encodeURIComponent(
              `Hola, estoy interesado en el producto: ${producto.nombre}\n` +
              `Cantidad: ${cantidad}\n` +
              `Vendedor: ${vendedor.name}\n` +
              `Imagen del producto: ${producto.imagen}`
            );
            window.open(`https://wa.me/${telefono}?text=${mensaje}`, '_blank');
          }
        }
      ]
    });

    await alert.present();
  }

  trackById(index: number, item: any) {
    return item.id;
  }

  private checkCartStatus() {
    this.cartQuantity = this.cartService.getTotalQuantity();
    this.cartHasItems = this.cartQuantity > 0;

    console.log('[CART] cantidad:', this.cartQuantity);
  }
  irAlCarrito() {
    console.log('Ir al carrito');
    // ejemplo:
    this.nav.navigateRoot('/tabs/cart');
  }
  // ======================
  // Cantidad seleccionada (solo UI)
  // ======================
  getCantidadSeleccionada(producto: any): number {
    return producto._qty ?? 1;
  }

  incrementarCantidad(producto: any, event: Event) {
    event.stopPropagation();
    producto._qty = (producto._qty ?? 1) + 1;
  }

  decrementarCantidad(producto: any, event: Event) {
    event.stopPropagation();
    if ((producto._qty ?? 1) > 1) {
      producto._qty--;
    }
  }
  async confirmarAgregarAlCarrito(producto: any, event: Event) {
    console.log("producto", producto);

    event.stopPropagation();

    if (producto.stock !== 'EN STOCK') return;

    const cantidad = producto._qty ?? 1;

    const alert = await this.alertController.create({
      header: 'Agregar al carrito',
      subHeader: producto.nombre,
      message: `Cantidad seleccionada: ${cantidad}`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Agregar',
          handler: () => {
            for (let i = 0; i < cantidad; i++) {
              this.cartService.increaseProduct({
                id: producto.id,
                name: producto.nombre,
                price: producto.precio,
                codigos: producto.codigos,
                url: producto.url
              });
            }

            producto._qty = 1;
            this.checkCartStatus();
          }
        }
      ]
    });

    await alert.present();
  }

  async compartirProducto(producto: any, event: Event) {
    event.stopPropagation();

    try {

      const fileName = `producto_${producto.id}.jpg`;

      const download = await Filesystem.downloadFile({
        url: producto.imagen,
        path: fileName,
        directory: Directory.Cache
      });

      if (!download.path) {
        throw new Error('No se pudo descargar la imagen');
      }

      await Share.share({
        title: producto.nombre,
        text: `${producto.nombre}

${producto.descripcion}

${producto.url}`,
        files: [download.path], // ahora TypeScript está feliz 😎
        dialogTitle: 'Compartir producto'
      });

    } catch (error) {
      console.error('Error compartiendo', error);
    }
  }
}
