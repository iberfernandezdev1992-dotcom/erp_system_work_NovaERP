import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, NavController, ToastController } from '@ionic/angular';
import { AdministrationService } from '../service/administration.service';

import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { firstValueFrom } from 'rxjs';
import { SQLiteService } from '../service/sqlite.service';
import { LoadingController } from '@ionic/angular/standalone';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: false,
})
export class Tab3Page {
  user: any | null;
  workOnline = true;
  isSyncing = false;
  syncProgress = 0;
  currentProductName = '';
  lastSync: Date | null = null;
  productos: any[] = [];

  private sqlite!: SQLiteConnection;
  private db!: SQLiteDBConnection;

  constructor(
    private router: Router,
    private alertCtrl: AlertController,
    public nav: NavController,
    private service: AdministrationService,
    private toast: ToastController,
    private sqliteService:SQLiteService,
      private loadingCtrl: LoadingController

  ) {
    // Recuperar usuario y configuraciones locales
    const storedUser = localStorage.getItem('user');
    this.user = storedUser ? JSON.parse(storedUser) : null;

    const savedMode = localStorage.getItem('workOnline');
    this.workOnline = savedMode ? savedMode === 'true' : true;

    const savedLastSync = localStorage.getItem('lastSync');
    this.lastSync = savedLastSync ? new Date(savedLastSync) : null;

    this.sqlite = new SQLiteConnection(CapacitorSQLite);
  }

  // 👉 Se abre la conexión cuando se entra al tab
async ionViewWillEnter() {
  this.db = await this.sqliteService.init();
  await this.loadProductsFromDB();
}

// Quitar completamente ionViewWillLeave


  // 👉 Se cierra la conexión al salir del tab
  async ionViewWillLeave() {
    // await this.closeSQLiteConnection();
  }

  private async initDB() {
    try {
      const consistency = await this.sqlite.checkConnectionsConsistency();
      const isConn = (await this.sqlite.isConnection('productosdb', false)).result;

      if (consistency.result && isConn) {
        this.db = await this.sqlite.retrieveConnection('productosdb', false);
        console.log('[SQLite] Usando conexión existente ✅');
      } else {
        this.db = await this.sqlite.createConnection('productosdb', false, 'no-encryption', 1, false);
        console.log('[SQLite] Nueva conexión creada ✅');
      }

      // Abrir la conexión si no está abierta
      const status = await this.db.isDBOpen();
      if (!status.result) {
        await this.db.open();
        console.log('[SQLite] Conexión abierta ✅');
      }

      // Crear tabla si no existe
      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS productos (
          id INTEGER PRIMARY KEY,
          nombre TEXT,
          codigos TEXT,
          descripcion TEXT,
          precio TEXT,
          precio1 TEXT,
          precio2 TEXT,
          stock TEXT,
          destacado INTEGER,
          sub_categorias_id INTEGER,
          deleted_at TEXT,
          created_at TEXT,
          updated_at TEXT,
          url TEXT,
          tipo TEXT,
          idval TEXT,
          cantidad INTEGER,
          total INTEGER,
          imagen TEXT
        );
      `);

      console.log('[SQLite] Tabla productos lista ✅');
    } catch (err) {
      console.error('❌ Error inicializando DB', err);
    }
  }

  async loadProductsFromDB() {
    if (!this.db) return;
    try {
      const resQuery = await this.db.query('SELECT * FROM productos');
      this.productos = resQuery.values ?? [];
      console.log('📊 Productos cargados desde SQLite:', this.productos.length);
    } catch (err) {
      console.error('❌ Error al leer productos de SQLite', err);
    }
  }

  // async syncProducts() {
  //   this.isSyncing = true;
  //   this.syncProgress = 0;

  //   try {
  //     const res: any = await firstValueFrom(this.service.getDatosProductosAll());
  //     this.productos = res.data;

  //     const totalImages = this.productos.length;
  //     let downloadedImages = 0;

  //     for (const p of this.productos) {
  //       this.currentProductName = p.nombre;
  //       let localImagePath = '';

  //       // Descargar imagen
  //       if (p.galeria && p.galeria.length > 0) {
  //         try {
  //           const blob = await firstValueFrom(this.service.getImage(p.galeria[0].id));
  //           if (blob) {
  //             const arrayBuffer = await blob.arrayBuffer();
  //             const bytes = new Uint8Array(arrayBuffer);
  //             const binary = Array.from(bytes).map(b => String.fromCharCode(b)).join('');
  //             const base64Data = btoa(binary);

  //             const saved = await Filesystem.writeFile({
  //               path: `productos/producto_${p.id}.jpg`,
  //               data: base64Data,
  //               directory: Directory.Data, // 🔹 CAMBIO AQUÍ
  //               recursive: true,
  //             });
  //             localImagePath = saved.uri;
  //           }
  //         } catch (err) {
  //           console.warn(`❌ No se pudo descargar la imagen del producto ID ${p.id}`, err);
  //         }
  //       }

  //       // Guardar producto
  //       try {
  //         await this.db.run(
  //           `INSERT OR REPLACE INTO productos 
  //             (id, nombre, codigos, descripcion, precio, precio1, precio2, stock, destacado, sub_categorias_id, deleted_at, created_at, updated_at, url, tipo, idval, cantidad, total, imagen)
  //            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  //           [
  //             p.id,
  //             p.nombre,
  //             p.codigos,
  //             p.descripcion,
  //             p.precio,
  //             p.precio1,
  //             p.precio2,
  //             p.stock,
  //             p.destacado,
  //             p.sub_categorias_id,
  //             p.deleted_at,
  //             p.created_at,
  //             p.updated_at,
  //             p.url,
  //             p.tipo,
  //             p.idval,
  //             p.cantidad,
  //             p.total,
  //             localImagePath,
  //           ]
  //         );
  //       } catch (err) {
  //         console.error(`❌ Error al guardar producto ID ${p.id}`, err);
  //       }

  //       downloadedImages++;
  //       this.syncProgress = Math.round((downloadedImages / totalImages) * 100);
  //     }

  //     this.isSyncing = false;
  //     this.currentProductName = '';
  //     this.lastSync = new Date();
  //     localStorage.setItem('lastSync', this.lastSync.toISOString());
  //     this.presentToast('Productos sincronizados correctamente ✅');
  //   } catch (err) {
  //     console.error('[Tab3] syncProducts error', err);
  //     this.isSyncing = false;
  //     this.currentProductName = '';
  //   }
  // }

//   async syncProducts() {
//   this.isSyncing = true;
//   this.syncProgress = 0;

//   try {
//     const res: any = await firstValueFrom(this.service.getDatosProductosAll());
//     this.productos = res.data;

//     const totalImages = this.productos.length;
//     let downloadedImages = 0;

//     for (const p of this.productos) {
//       this.currentProductName = p.nombre;
//       let localImagePath = '';

//       // Descargar imagen
//       if (p.galeria && p.galeria.length > 0) {
//         try {
//           const blob = await firstValueFrom(this.service.getImage(p.galeria[0].id));
//           if (blob) {
//             const arrayBuffer = await blob.arrayBuffer();
//             const bytes = new Uint8Array(arrayBuffer);
//             const binary = Array.from(bytes).map(b => String.fromCharCode(b)).join('');
//             const base64Data = btoa(binary);

//             const saved = await Filesystem.writeFile({
//               path: `productos/producto_${p.id}.jpg`,
//               data: base64Data,
//               directory: Directory.Data,
//               recursive: true,
//             });
//             localImagePath = saved.uri;
//           }
//         } catch (err) {
//           console.warn(`❌ No se pudo descargar la imagen del producto ID ${p.id}`, err);
//         }
//       }

//       // Guardar producto
//       try {
//         await this.db.run(
//           `INSERT OR REPLACE INTO productos 
//             (id, nombre, codigos, descripcion, precio, precio1, precio2, stock, destacado, sub_categorias_id, deleted_at, created_at, updated_at, url, tipo, idval, cantidad, total, imagen)
//            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
//           [
//             p.id,
//             p.nombre,
//             p.codigos,
//             p.descripcion,
//             p.precio,
//             p.precio1,
//             p.precio2,
//             p.stock,
//             p.destacado,
//             p.sub_categorias_id,
//             p.deleted_at,
//             p.created_at,
//             p.updated_at,
//             p.url,
//             p.tipo,
//             p.idval,
//             p.cantidad,
//             p.total,
//             localImagePath,
//           ]
//         );
//       } catch (err) {
//         console.error(`❌ Error al guardar producto ID ${p.id}`, err);
//       }

//       downloadedImages++;
//       this.syncProgress = Math.round((downloadedImages / totalImages) * 100);
//     }

//     // 🔹 Eliminar productos que ya no existen en el servidor
//     try {
//       const idsFromServer = this.productos.map(p => p.id);
//       const placeholders = idsFromServer.map(() => '?').join(',');

//       // Obtener productos locales que ya no están en el servidor
//       const rows: any = await this.db.query(
//         `SELECT id, imagen FROM productos WHERE id NOT IN (${placeholders})`,
//         idsFromServer
//       );

//       // Eliminar imágenes locales de esos productos
//       if (rows.values && rows.values.length > 0) {
//         for (const row of rows.values) {
//           if (row.imagen) {
//             try {
//               // Borrar archivo físico
//               await Filesystem.deleteFile({
//                 path: row.imagen.replace('file://', ''), // limpiar URI
//               });
//               console.log(`🗑 Imagen eliminada: ${row.imagen}`);
//             } catch (err) {
//               console.warn(`⚠ No se pudo eliminar imagen de producto ID ${row.id}`, err);
//             }
//           }
//         }
//       }

//       // Borrar registros de la BD local
//       await this.db.run(
//         `DELETE FROM productos WHERE id NOT IN (${placeholders})`,
//         idsFromServer
//       );
//       console.log(`🗑 Productos eliminados de la BD local que ya no existen en el servidor`);
//     } catch (err) {
//       console.error('❌ Error al eliminar productos antiguos', err);
//     }

//     this.isSyncing = false;
//     this.currentProductName = '';
//     this.lastSync = new Date();
//     localStorage.setItem('lastSync', this.lastSync.toISOString());
//     this.presentToast('Productos sincronizados correctamente ✅');
//   } catch (err) {
//     console.error('[Tab3] syncProducts error', err);
//     this.isSyncing = false;
//     this.currentProductName = '';
//   }
// }


async syncProducts() {
  this.isSyncing = true;
  this.syncProgress = 0;

  try {
    const db = await this.sqliteService.init();

    // 1️⃣ Obtener productos del backend
    const res: any = await firstValueFrom(this.service.getDatosProductosAll());
    this.productos = res.data;

    const totalProducts = this.productos.length;
    let processedProducts = 0;

    for (const p of this.productos) {
      this.currentProductName = p.nombre;
      let mainImagePath = '';

      // 2️⃣ Descargar imagen principal
      try {
        let blob: Blob | null = null;
        if (!p.galeria || !p.galeria.length) {
          blob = await firstValueFrom(this.service.getImageUnique(p.id));
        } else {
          blob = await firstValueFrom(this.service.getImage(p.galeria[0].id));
        }

        if (blob) {
          const arrayBuffer = await blob.arrayBuffer();
          const bytes = new Uint8Array(arrayBuffer);
          const binary = Array.from(bytes).map(b => String.fromCharCode(b)).join('');
          const base64Data = btoa(binary);

          const saved = await Filesystem.writeFile({
            path: `productos/producto_${p.id}.jpg`,
            data: base64Data,
            directory: Directory.Data,
            recursive: true,
          });
          mainImagePath = saved.uri;
        }
      } catch (err) {
        console.warn(`❌ No se pudo descargar la imagen principal del producto ID ${p.id}`, err);
      }

      // 3️⃣ Guardar producto en SQLite (solo ruta)
      try {
        await db.run(
          `INSERT OR REPLACE INTO productos
            (id, nombre, codigos, descripcion, precio, precio1, precio2, stock, destacado, sub_categorias_id, deleted_at, created_at, updated_at, url, tipo, idval, cantidad, total, imagen)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            p.id, p.nombre, p.codigos, p.descripcion, p.precio, p.precio1, p.precio2, p.stock,
            p.destacado, p.sub_categorias_id, p.deleted_at, p.created_at, p.updated_at,
            p.url, p.tipo, p.idval, p.cantidad ?? 0, p.total ?? 0,
            mainImagePath
          ]
        );
      } catch (err) {
        console.error(`❌ Error al guardar producto ID ${p.id}`, err);
      }

      // 4️⃣ Guardar galería si existe
      if (p.galeria && p.galeria.length) {
        for (const g of p.galeria) {
          let localGaleriaPath = '';
          try {
            const blob = await firstValueFrom(this.service.getImage(g.id));
            if (blob) {
              const arrayBuffer = await blob.arrayBuffer();
              const bytes = new Uint8Array(arrayBuffer);
              const binary = Array.from(bytes).map(b => String.fromCharCode(b)).join('');
              const base64Data = btoa(binary);

              const saved = await Filesystem.writeFile({
                path: `productos/producto_${p.id}_galeria_${g.id}.jpg`,
                data: base64Data,
                directory: Directory.Data,
                recursive: true,
              });
              localGaleriaPath = saved.uri;
            }
          } catch (err) {
            console.warn(`❌ No se pudo descargar imagen galería ID ${g.id} del producto ${p.id}`, err);
          }

          try {
            await db.run(
              `INSERT OR REPLACE INTO producto_galeria
                (id, producto_id, title, description, src, local_path)
               VALUES (?, ?, ?, ?, ?, ?)`,
              [g.id, p.id, g.title, g.description, g.src, localGaleriaPath]
            );
          } catch (err) {
            console.error(`❌ Error al guardar galería del producto ${p.id}`, err);
          }
        }
      }

      processedProducts++;
      this.syncProgress = Math.round((processedProducts / totalProducts) * 100);
    }

    // 5️⃣ Eliminar productos antiguos y sus imágenes
    try {
      const idsFromServer = this.productos.map(p => p.id);
      const placeholders = idsFromServer.map(() => '?').join(',');

      const oldProducts: any = await db.query(
        `SELECT id, imagen FROM productos WHERE id NOT IN (${placeholders})`,
        idsFromServer
      );

      if (oldProducts.values && oldProducts.values.length > 0) {
        for (const row of oldProducts.values) {
          if (row.imagen) {
            try {
              await Filesystem.deleteFile({ path: row.imagen.replace('file://', '') });
            } catch {}
          }
        }
      }

      await db.run(`DELETE FROM productos WHERE id NOT IN (${placeholders})`, idsFromServer);
      await db.run(`DELETE FROM producto_galeria WHERE producto_id NOT IN (${placeholders})`, idsFromServer);

      console.log('🗑 Productos antiguos y galería eliminados');
    } catch (err) {
      console.error('❌ Error eliminando productos antiguos', err);
    }

    // 6️⃣ Mostrar productos y galerías guardadas
    try {
      const savedProducts: any = await db.query('SELECT * FROM productos');
      console.log('📦 Productos guardados:', savedProducts.values);

      const savedGaleria: any = await db.query('SELECT * FROM producto_galeria');
      console.log('🖼 Galerías guardadas:', savedGaleria.values);
    } catch (err) {
      console.error('❌ Error al leer datos guardados', err);
    }

    this.isSyncing = false;
    this.currentProductName = '';
    this.lastSync = new Date();
    localStorage.setItem('lastSync', this.lastSync.toISOString());
    this.presentToast('Productos sincronizados correctamente ✅');

  } catch (err) {
    console.error('[Tab3] syncProducts error', err);
    this.isSyncing = false;
    this.currentProductName = '';
  }
}












  async logout() {
    const alert = await this.alertCtrl.create({
      header: 'Confirmar',
      message: '¿Estás seguro que quieres cerrar sesión?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Cerrar sesión',
          handler: () => {
            localStorage.clear();
            this.nav.navigateRoot('presentation');
          },
        },
      ],
    });
    await alert.present();
  }

  goToEmpresaInfo() {
    this.router.navigate(['/historia']);
  }

  toggleWorkMode() {
    localStorage.setItem('workOnline', String(this.workOnline));
    this.presentToast(
      this.workOnline
        ? 'Modo en línea activado'
        : 'Modo offline activado (usando SQLite)'
    );
  }

  private async presentToast(msg: string) {
    const t = await this.toast.create({ message: msg, duration: 2000 });
    await t.present();
  }

  private async closeSQLiteConnection() {
    if (this.db) {
      const status = await this.db.isDBOpen();
      if (status.result) {
        await this.db.close();
        console.log('[SQLite] Conexión cerrada ✅');
        await this.sqlite.closeConnection('productosdb', false);
        console.log('[SQLite] Conexión eliminada del pool ✅');
      }
    }
  }

  goToSolicitudes(){
    this.router.navigate(['/mis-solicitudes']);
  }
}
