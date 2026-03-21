import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { BehaviorSubject } from 'rxjs';
import { PathService } from './path.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  path = this.url.path;
  accesToken: any;
  httpOptions: { headers: HttpHeaders; } | any;
  httpOptions2: { headers: HttpHeaders; } | any;
  private currentUserSubject = new BehaviorSubject<any>(null);
  constructor(private http: HttpClient, private url: PathService) { }




  loginVerified(email: any, password: any): Observable<any> {
    this.accesToken = localStorage.getItem('token');
    this.httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        // 'Authorization': 'Bearer ' + this.accesToken
      }),
    };

    var datoaEnviar = {
      "email": email,
      "password": password,
    }

    return this.http.post(this.path + "login-app", datoaEnviar, this.httpOptions)
      .pipe(
        tap((data: any) => {
          return of(data);
        }),
        catchError((err) => {
          return throwError(err);
        }));
  }

  loginVerifiedPassword(phone: any, role: any, password: any): Observable<any> {
    this.accesToken = localStorage.getItem('token');
    this.httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        // 'Authorization': 'Bearer ' + this.accesToken
      }),
    };

    var datoaEnviar = {
      "phone": phone,
      "role": role,
      "password": password
    }

    return this.http.post(this.path + "session-cliente/login-password", datoaEnviar, this.httpOptions)
      .pipe(
        tap((data: any) => {
          return of(data);
        }),
        catchError((err) => {
          return throwError(err);
        }));
  }

  register(data: any): Observable<any> {
    return this.http.post(this.path + "register", data, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    }).pipe(
      tap(response => of(response)),
      catchError(err => throwError(err))
    );
  }

  updateUser(data:any): Observable<any> {
    const token = localStorage.getItem('token'); 
    if (!token) {
      throw new Error('Token no disponible');
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    var datoaEnviar = data;

    return this.http.put(`${this.path}user/update`,datoaEnviar, { headers });
  }

   getProfileRiver(id:any): Observable<any> {
    this.accesToken = localStorage.getItem('token');
    this.httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + this.accesToken
      }), 
  };


    return this.http.get(`${this.path}rider/${id}`, this.httpOptions)
      .pipe(
        tap((data: any) => {
          return of(data);
        }),
        catchError((err) => {
          return throwError(err);
        }));
  }
  registerUser(
  name: string,
  email: string,
  celular: string,
  password: string,
  rol: string
): Observable<any> {

  const body = {
    name: name,
    email: email,
    celular: celular,
    password: password,
     rol: rol
  };

  const headers = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  return this.http.post(
    `${this.path}register`,
    body,
    { headers }
  ).pipe(
    tap((response: any) => response),
    catchError((error) => {
      console.error('Error en registro:', error);
      return throwError(() => error);
    })
  );
}
}
