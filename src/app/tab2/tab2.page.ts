import { Component, OnInit, ViewChild } from '@angular/core';
import { AdministrationService } from '../service/administration.service';
import { AlertController, IonInfiniteScroll, LoadingController, ModalController, IonContent, AlertInput } from '@ionic/angular';
import { ImageModalPage } from '../gallery/image-modal/image-modal.page';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
interface User {
  id: number;
  name: string;
  email: string;
  email_verified_at: string | null;
  rol: string | null;
  created_at: string;
  updated_at: string;
}

interface Vendedor {
  id: number;
  name: string;
  email: string;
  rol: string | null;
  celular?: string;
}

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: false,
})
export class Tab2Page implements OnInit {
  @ViewChild(IonInfiniteScroll) infiniteScroll: IonInfiniteScroll | any;
  @ViewChild(IonContent) content: IonContent | any;

  categorias: any[] = [];
  categoriaSeleccionada: number | null = null;
  subcategorias: any[] = [];
  subcategoriaSeleccionada: number | null = null;

  productos: any[] = [];
  productosFiltrados: any[] = [];
  page: number = 1;
  totalPages: number = 1;
  searchTerm: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  loading: boolean = false;

  userKey: any | null;
  esInvitado: boolean = false;

  vendedores: any;
  soloVendedores: Vendedor[] = [];

  constructor(
    private service: AdministrationService,
    private loadingCtrl: LoadingController,
    public modalCtrl: ModalController,
    public alertController: AlertController
  ) {}

  ngOnInit() {}

  ionViewWillEnter() {
 const user = JSON.parse(localStorage.getItem('user') || '{}');

this.esInvitado = ['invitado', 'app_cliente'].includes(user.rol);

console.log('ROL DEL USUARIO:', user.rol);
console.log('¿ES INVITADO?:', this.esInvitado);
    this.loadCategorias();
    this.loadVendedores();
  }

  // ------------------- CATEGORÍAS -------------------
  async loadCategorias() {
    const loading = await this.loadingCtrl.create({
      message: 'Cargando categorías...',
      spinner: 'crescent'
    });
    await loading.present();

    this.service.getCategoriasDlimet().subscribe({
      next: async (res: any) => {
        this.categorias = res.data;
        this.categoriaSeleccionada = this.categorias.length ? this.categorias[0].id : null;

        if (this.categoriaSeleccionada) {
          await this.loadSubcategorias(this.categoriaSeleccionada);
        }
        await loading.dismiss();
      },
      error: async (err) => {
        console.error(err);
        await loading.dismiss();
      }
    });
  }

  async loadSubcategorias(categoriaId: number) {
    const loading = await this.loadingCtrl.create({
      message: 'Cargando subcategorías...',
      spinner: 'crescent'
    });
    await loading.present();

    this.service.getSubcategorias(categoriaId).subscribe({
      next: async (res: any) => {
        this.subcategorias = res.data;
        this.subcategoriaSeleccionada = this.subcategorias.length ? this.subcategorias[0].id : null;

        // Cargar productos de la primera subcategoría
        this.page = 1;
        this.productos = [];
        this.productosFiltrados = [];
        if (this.infiniteScroll) this.infiniteScroll.disabled = false;
        this.loadProductos(this.page, undefined, this.subcategoriaSeleccionada ?? undefined);

        await loading.dismiss();
      },
      error: async (err) => {
        console.error(err);
        await loading.dismiss();
      }
    });
  }

  onCategoriaChange(event: any) {
    const categoriaId = event.detail.value;
    this.categoriaSeleccionada = categoriaId;
    this.loadSubcategorias(categoriaId);
  }

  onSubcategoriaChange(event: any) {
    this.subcategoriaSeleccionada = event.detail.value;
    this.page = 1;
    this.productos = [];
    this.productosFiltrados = [];
    if (this.infiniteScroll) this.infiniteScroll.disabled = false;
    this.loadProductos(this.page, undefined, this.subcategoriaSeleccionada ?? undefined);
  }

  // ------------------- PRODUCTOS -------------------
  async loadProductos(page: number, event?: any, subcategoriaId?: number) {
    if (this.loading) return;
    this.loading = true;

    // Guardar scroll antes de actualizar
    const scrollElement = await this.content?.getScrollElement();
    const scrollTopBefore = scrollElement ? scrollElement.scrollTop : 0;

    this.service.getDatosProductos(
      page,
      this.searchTerm,
      this.sortDirection,
      subcategoriaId?.toString() || ''
    ).subscribe({
      next: (res: any) => {
        if (page === 1) {
          this.productos = [...res.data.data];
        } else {
          this.productos = [...this.productos, ...res.data.data];
        }

        this.productosFiltrados = [...this.productos];
        this.totalPages = res.data.last_page;

        if (event) event.target.complete();
        if (this.page >= this.totalPages && this.infiniteScroll) this.infiniteScroll.disabled = true;

        this.loading = false;

        // Restaurar scroll
        setTimeout(() => {
          if (scrollElement) scrollElement.scrollTop = scrollTopBefore;
        }, 50);
      },
      error: (err) => {
        console.error(err);
        if (event) event.target.complete();
        this.loading = false;
      }
    });
  }

  loadMore(event: any) {
    if (this.loading) {
      event.target.complete();
      return;
    }

    if (this.page >= this.totalPages) {
      event.target.disabled = true;
      event.target.complete();
      return;
    }

    this.page++;
    this.loadProductos(this.page, event, this.subcategoriaSeleccionada ?? undefined);
  }

  // ------------------- MODALES -------------------
  async openModal(producto: any, event: Event) {
    event.stopPropagation();
    const modal = await this.modalCtrl.create({
      component: ImageModalPage,
      componentProps: { producto }
    });
    await modal.present();
  }

  // ------------------- VENDEDORES -------------------
  loadVendedores() {
    this.service.getVendedores().subscribe({
      next: (res: any) => {
        this.vendedores = res.data;
        this.soloVendedores = this.vendedores.filter((user: User) => user.rol === 'vendedor');
      },
      error: (err) => console.error(err)
    });
  }

  // ------------------- WHATSAPP -------------------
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

    const inputs: AlertInput[] = vendedoresFiltrados.map((v, i) => ({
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
            const vendedorSeleccionado = this.vendedores.find((v: Vendedor) => v.id == +data);
            if (!vendedorSeleccionado) return;
            this.pedirCantidadYEnviar(producto, vendedorSeleccionado);
          }
        }
      ]
    });

    await alert.present();
  }

  async pedirCantidadYEnviar(producto: any, vendedor: Vendedor) {
    const alert = await this.alertController.create({
      header: 'Cantidad',
      inputs: [
        {
          name: 'cantidad',
          type: 'number' as const,
          placeholder: 'Ingrese la cantidad',
          min: 1,
          value: 1
        }
      ],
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
            const url = `https://wa.me/${telefono}?text=${mensaje}`;
            window.open(url, '_blank');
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
