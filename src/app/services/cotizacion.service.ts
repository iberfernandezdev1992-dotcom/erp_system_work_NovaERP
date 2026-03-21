import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

import { CotizacionPayload } from '../model/cotizacion.model';
import { PathService } from '../service/path.service';

@Injectable({
  providedIn: 'root'
})
export class CotizacionService {

  private endpoint = 'cotizaciones';

  constructor(
    private http: HttpClient,
    private pathService: PathService
  ) {}

  /**
   * Crear cotización
   */
  crearCotizacion(payload: CotizacionPayload): Observable<any> {
    const token = localStorage.getItem('token');

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(token ? { Authorization: this.formatToken(token) } : {})
    });

    return this.http.post(
      `${this.pathService.path}${this.endpoint}`,
      payload,
      { headers }
    );
  }

  /**
   * Normaliza el token (Bearer)
   */
  private formatToken(token: string): string {
    return token.startsWith('Bearer ')
      ? token
      : `Bearer ${token}`;
  }
}