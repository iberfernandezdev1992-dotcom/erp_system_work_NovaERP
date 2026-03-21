import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

import { AuthService } from 'src/app/service/auth.service';
import { IonicModule, NavController, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    IonicModule,
    CommonModule,
    ReactiveFormsModule,
  ],
})

export class LoginPage implements OnInit {
  loginForm!: FormGroup;

  constructor(private fb: FormBuilder,
    public toast: ToastController,
    public nav: NavController,
    private authService: AuthService,
    public router: Router
  ) { }

  ngOnInit() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  get email() {
    return this.loginForm.get('email')!;
  }

  get password() {
    return this.loginForm.get('password')!;
  }

  onSubmit() {
    if (this.loginForm.valid) {
      const { email, password } = this.loginForm.value;

      this.authService.loginVerified(email, password).subscribe({
        next: (res) => {
          if (res.user.estado) {
            console.log('Respuesta del backend:', res);
            this.smsServer("Acceso Autorizado", 'success')
            localStorage.setItem("user", JSON.stringify(res.user));
            localStorage.setItem("token", res.access_token);
            this.nav.navigateRoot('tabs/tab1');
          } else {
            this.smsServer("Acceso denegado el usuario no esta habilitado", 'error')

          }


          // if (res.usuario_verificado) {
          //   this.smsServer(res.message)
          //   this.passwordVerify = true;
          // } else {
          //   this.smsServer(res.message)
          //   this.router.navigateByUrl('/register', {
          //     state: { passwordVerifyPhone: this.celPhone, position:this.position }
          //   });
          // }
        },
        error: (err) => {
          console.error('Error de conexión o servidor:', err);
          this.smsServer(err.error.message, 'error')

        }
      });
    } else {
      console.log('Formulario inválido');
    }
  }

  async smsServer(sms: string, type: 'success' | 'error' = 'success') {
    const toast = await this.toast.create({
      message: sms,
      duration: 2000,
      position: 'bottom',
      cssClass: type === 'success' ? 'toast-success' : 'toast-error'
    });
    toast.present();
  }

  registrar() {
    this.router.navigate(['/register']);
  }

  ingresarComoInvitado() {
    const usuarioInvitado = {
      id: 0,
      name: 'Invitado',
      email: 'invitado@dimemat.com',
      rol: 'invitado',
      created_at: new Date().toISOString(),
    };

    // Guardar el usuario simulado en localStorage
    localStorage.setItem('user', JSON.stringify(usuarioInvitado));
    localStorage.setItem('token', 'invitado'); // Puedes usarlo para restringir o mostrar precios

    // Redirigir al login o a otra página directamente
    this.nav.navigateRoot('/tabs/tab1');
  }
}
