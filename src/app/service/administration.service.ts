import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { BehaviorSubject } from 'rxjs';
import { PathService } from './path.service';

@Injectable({
  providedIn: 'root'
})
export class AdministrationService {
path = this.url.path;
  accesToken: any;
  httpOptions: { headers: HttpHeaders; } | any;
  httpOptions2: { headers: HttpHeaders; } | any;
  private currentUserSubject = new BehaviorSubject<any>(null);
  constructor(private http: HttpClient, private url: PathService) { }


 getDatosProductos(
  page: number = 1,
  search: string = '',
  sortDirection: 'asc' | 'desc' = 'asc',
  subcategoriaId: string = ''
): Observable<any> {
  // const token = localStorage.getItem('token');
  // if (!token) {
  //   throw new Error('Token no disponible');
  // }

  // const headers = new HttpHeaders({
  //   Authorization: `Bearer ${token}`,
  // });

  let params = new HttpParams()
    .set('page', page.toString())
    .set('orval', 'nombre') // ordenar por campo "nombre", fijo
    .set('ortip', sortDirection); // dirección: asc o desc

  // Añadir si hay búsqueda
  if (search) {
    params = params.set('search', search);
  }

  // Añadir si hay subcategoría
  if (subcategoriaId) {
    params = params.set('subcategoria_id', subcategoriaId);
  }

  return this.http.get(`${this.path}datosProductos`, {  params });
}

getDatosProductosAll(
  search: string = '',
  sortDirection: 'asc' | 'desc' = 'asc',
  subcategoriaId: string = ''
): Observable<any> {
  let params = new HttpParams()
    .set('orval', 'nombre') // ordenar por campo "nombre", fijo
    .set('ortip', sortDirection); // dirección: asc o desc

  // Añadir si hay búsqueda
  if (search) {
    params = params.set('search', search);
  }

  // Añadir si hay subcategoría
  if (subcategoriaId) {
    params = params.set('subcategoria_id', subcategoriaId);
  }

  return this.http.get(`${this.path}datosProductosOfflineImages`, { params });
}

  getCategoriasDlimet(): Observable<any> {
    // const token = localStorage.getItem('token'); // Recupera el token desde localStorage
    // if (!token) {
    //   throw new Error('Token no disponible');
    // }

    // const headers = new HttpHeaders({
    //   Authorization: `Bearer ${token}`,
    // });

    return this.http.get(`${this.path}categorias`, {  });
  }

   getVendedores(): Observable<any> {
    // const token = localStorage.getItem('token'); // Recupera el token desde localStorage
    // if (!token) {
    //   throw new Error('Token no disponible');
    // }

    // const headers = new HttpHeaders({
    //   Authorization: `Bearer ${token}`,
    // });

    return this.http.get(`${this.path}usuarios`, {  });
  }
getImage(id: number): Observable<Blob> {
  const url = `${this.path}descargar-imagen-galeria/${id}`;

  // Solo usa token si tu API lo requiere
  const token = localStorage.getItem('token');
  const headers = token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : undefined;

  return this.http.get(url, {
    responseType: 'blob', // 🔹 Muy importante
    headers
  });
}

getImageUnique(id: number): Observable<Blob> {
  const url = `${this.path}descargar-imagen/${id}`;

  // Solo usa token si tu API lo requiere
  const token = localStorage.getItem('token');
  const headers = token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : undefined;

  return this.http.get(url, {
    responseType: 'blob', // 🔹 Muy importante
    headers
  });
}



getSubcategorias(categoriaId: number): Observable<any> {
  // const token = localStorage.getItem('token');
  // if (!token) {
  //   throw new Error('Token no disponible');
  // }

  // const headers = new HttpHeaders({
  //   Authorization: `Bearer ${token}`,
  // });

  return this.http.get(`${this.path}subcategorias/categoria/${categoriaId}`, {  });
}


  getServices(): Observable<any> {
    const token = localStorage.getItem('token'); // Recupera el token desde localStorage
    if (!token) {
      throw new Error('Token no disponible');
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.get(`${this.path}services`, { headers });
  }

  
  getUsers(): Observable<any> {
    const token = localStorage.getItem('token'); // Recupera el token desde localStorage
    if (!token) {
      throw new Error('Token no disponible');
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.get(`${this.path}usuarios`, { headers });
  }

  getCategorias(): Observable<any> {
    const token = localStorage.getItem('token'); // Recupera el token desde localStorage
    if (!token) {
      throw new Error('Token no disponible');
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.get(`${this.path}service-categories/active`, { headers });
  }

  pushRegister(data: any): Observable<any> {
    const token = localStorage.getItem('token'); // Recupera el token desde localStorage
    if (!token) {
      throw new Error('Token no disponible');
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
    var datoaEnviar = data;
    return this.http.post(`${this.path}push/token`, datoaEnviar, { headers });
  }

  getCategories(id: any): Observable<any> {
    const token = localStorage.getItem('token'); // Recupera el token desde localStorage
    if (!token) {
      throw new Error('Token no disponible');
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.get(`${this.path}service-categories/by-service/${id}`, { headers });
  }

  getVehicles(id: any): Observable<any> {
    const token = localStorage.getItem('token'); // Recupera el token desde localStorage
    if (!token) {
      throw new Error('Token no disponible');
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.get(`${this.path}vehicle-types/serviceCat/${id}`, { headers });
  }

  getAddresses(id: any): Observable<any> {
    const token = localStorage.getItem('token'); // Recupera el token desde localStorage
    if (!token) {
      throw new Error('Token no disponible');
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.get(`${this.path}address-rider/direction-riders/${id}`, { headers });
  }

  addAddresses(data: any): Observable<any> {
    const token = localStorage.getItem('token'); // Recupera el token desde localStorage
    if (!token) {
      throw new Error('Token no disponible');
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
    var datoaEnviar = data;
    return this.http.post(`${this.path}address-rider`, datoaEnviar, { headers });
  }

  deleteAddresses(id: any): Observable<any> {
    const token = localStorage.getItem('token'); // Recupera el token desde localStorage
    if (!token) {
      throw new Error('Token no disponible');
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.delete(`${this.path}address-rider/${id}`, { headers });
  }

  paramsZona(data: any): Observable<any> {
    this.accesToken = localStorage.getItem('token');
    this.httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + this.accesToken
      }),
    };

    var datoaEnviar = data;

    return this.http.post(this.path + "zona/check-location", datoaEnviar, this.httpOptions)
      .pipe(
        tap((data: any) => {
          return of(data);
        }),
        catchError((err) => {
          return throwError(err);
        }));
  }

  /**
 * 📋 Obtener cotizaciones por usuario (id_user)
 */
getCotizacionesPorUsuario(idUser: number): Observable<any> {
  const token = localStorage.getItem('token');
  if (!token) {
    throw new Error('Token no disponible');
  }

  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`,
    Accept: 'application/json'
  });

  return this.http.get(
    `${this.path}cotizaciones/usuario/${idUser}`,
    { headers }
  );
}
}