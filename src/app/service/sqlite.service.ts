// import { Injectable } from '@angular/core';
// import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';

// @Injectable({
//   providedIn: 'root'
// })
// export class SQLiteService {
//   private sqlite: SQLiteConnection;
//   private db: SQLiteDBConnection | null = null;
//   private readonly dbName = 'productosdb';
//   private initPromise: Promise<SQLiteDBConnection> | null = null;

//   constructor() {
//     this.sqlite = new SQLiteConnection(CapacitorSQLite);
//   }

//   /** Inicializa la conexión (solo una vez) */
//   async init(): Promise<SQLiteDBConnection> {
//     if (this.db) {
//       const status = await this.db.isDBOpen();
//       if (!status.result) await this.db.open();
//       return this.db;
//     }

//     if (this.initPromise) return this.initPromise;

//     this.initPromise = this._init();
//     return this.initPromise;
//   }

//   private async _init(): Promise<SQLiteDBConnection> {
//     try {
//       const exists = await this.sqlite.isConnection(this.dbName, false);
//       if (exists.result) {
//         this.db = await this.sqlite.retrieveConnection(this.dbName, false);
//         const isOpen = await this.db.isDBOpen();
//         if (!isOpen.result) await this.db.open();
//         console.log('[SQLiteService] Conexión recuperada ✅');
//       } else {
//         this.db = await this.sqlite.createConnection(this.dbName, false, 'no-encryption', 1, false);
//         await this.db.open();
//         console.log('[SQLiteService] Nueva conexión creada ✅');
//       }

//       await this.db.execute(`
//         CREATE TABLE IF NOT EXISTS productos (
//           id INTEGER PRIMARY KEY,
//           nombre TEXT,
//           codigos TEXT,
//           descripcion TEXT,
//           precio TEXT,
//           precio1 TEXT,
//           precio2 TEXT,
//           stock TEXT,
//           destacado INTEGER,
//           sub_categorias_id INTEGER,
//           deleted_at TEXT,
//           created_at TEXT,
//           updated_at TEXT,
//           url TEXT,
//           tipo TEXT,
//           idval TEXT,
//           cantidad INTEGER,
//           total INTEGER,
//           imagen TEXT
//         );
//       `);
//       console.log('[SQLiteService] Tabla productos lista ✅');

//       return this.db;
//     } catch (err) {
//       console.error('[SQLiteService] Error inicializando DB', err);
//       throw err;
//     } finally {
//       this.initPromise = null;
//     }
//   }

//   getConnection(): SQLiteDBConnection {
//     if (!this.db) throw new Error('[SQLiteService] DB no inicializada');
//     return this.db;
//   }

//   /** Cierra DB solo cuando quieras cerrar la app */
//   async close(): Promise<void> {
//     if (this.db) {
//       await this.db.close();
//       await this.sqlite.closeConnection(this.dbName, false);
//       console.log('[SQLiteService] Conexión cerrada ✅');
//       this.db = null;
//     }
//   }
// }

import { Injectable } from '@angular/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';

@Injectable({
  providedIn: 'root'
})
export class SQLiteService {
  private sqlite: SQLiteConnection;
  private db: SQLiteDBConnection | null = null;
  private readonly dbName = 'productosdb';
  private initPromise: Promise<SQLiteDBConnection> | null = null;

  constructor() {
    this.sqlite = new SQLiteConnection(CapacitorSQLite);
  }

  /** Inicializa la conexión y crea tablas si no existen */
  async init(): Promise<SQLiteDBConnection> {
    if (this.db) {
      const status = await this.db.isDBOpen();
      if (!status.result) await this.db.open();
      return this.db;
    }

    if (this.initPromise) return this.initPromise;
    this.initPromise = this._init();
    return this.initPromise;
  }

  private async _init(): Promise<SQLiteDBConnection> {
    try {
      const exists = await this.sqlite.isConnection(this.dbName, false);
      if (exists.result) {
        this.db = await this.sqlite.retrieveConnection(this.dbName, false);
        const isOpen = await this.db.isDBOpen();
        if (!isOpen.result) await this.db.open();
        console.log('[SQLiteService] Conexión recuperada ✅');
      } else {
        // 👇 Cerrar posibles conexiones colgadas antes de crear una nueva
        try {
          await this.sqlite.closeConnection(this.dbName, false);
        } catch (e) {
          // ignorar si no existía
        }

        this.db = await this.sqlite.createConnection(this.dbName, false, 'no-encryption', 1, false);
        await this.db.open();
        console.log('[SQLiteService] Nueva conexión creada ✅');
      }

      // Tablas existentes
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
          total INTEGER
        );
      `);

      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS producto_galeria (
          id INTEGER PRIMARY KEY,
          producto_id INTEGER,
          title TEXT,
          description TEXT,
          src TEXT,
          local_path TEXT
        );
      `);

      // 🔹 Ejecutar migración automáticamente
      await this.migrateProductosTable(this.db);

      return this.db;
    } catch (err) {
      console.error('[SQLiteService] Error inicializando DB', err);
      throw err;
    } finally {
      this.initPromise = null;
    }
  }

  getConnection(): SQLiteDBConnection {
    if (!this.db) throw new Error('[SQLiteService] DB no inicializada');
    return this.db;
  }

  async close(): Promise<void> {
    if (this.db) {
      await this.db.close();
      await this.sqlite.closeConnection(this.dbName, false);
      console.log('[SQLiteService] Conexión cerrada ✅');
      this.db = null;
    }
  }

  private async migrateProductosTable(db: SQLiteDBConnection) {
    try {
      // Obtener columnas actuales
      const columns: any = await db.query(`PRAGMA table_info(productos);`);
      const columnNames = columns.values.map((col: any) => col.name);

      // Si ya existe 'imagen', no hace falta migrar
      if (columnNames.includes('imagen')) {
        console.log('[SQLiteService] Columna "imagen" ya existe ✅');
        return;
      }

      console.log('[SQLiteService] Migrando tabla productos para agregar columna "imagen"...');

      // Crear tabla temporal con columna 'imagen'
      await db.execute(`
        CREATE TABLE IF NOT EXISTS productos_new (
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

      // Copiar datos existentes (imagen se quedará NULL para todos)
      await db.execute(`
        INSERT INTO productos_new (id, nombre, codigos, descripcion, precio, precio1, precio2, stock, destacado, sub_categorias_id, deleted_at, created_at, updated_at, url, tipo, idval, cantidad, total)
        SELECT id, nombre, codigos, descripcion, precio, precio1, precio2, stock, destacado, sub_categorias_id, deleted_at, created_at, updated_at, url, tipo, idval, cantidad, total
        FROM productos;
      `);

      // Eliminar tabla vieja
      await db.execute(`DROP TABLE productos;`);

      // Renombrar tabla nueva
      await db.execute(`ALTER TABLE productos_new RENAME TO productos;`);

      console.log('✅ Migración de tabla productos completada, columna "imagen" agregada');
    } catch (err) {
      console.error('❌ Error en la migración de tabla productos', err);
    }
  }
}
