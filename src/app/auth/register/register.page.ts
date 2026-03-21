import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NavController, LoadingController, AlertController } from '@ionic/angular';
import { Location } from '@angular/common';
import { AuthService } from 'src/app/service/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: false
})
export class RegisterPage implements OnInit {

  registerForm!: FormGroup;
  loading: HTMLIonLoadingElement | null = null;
  isLoading = false;
  constructor(
    private fb: FormBuilder,
    private navCtrl: NavController,
    private location: Location,
    private authService: AuthService,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController
  ) { }

  ngOnInit() {
    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      celular: ['', Validators.required],
      rol: ['app_cliente'],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  // Getters
  get name() { return this.registerForm.get('name'); }
  get email() { return this.registerForm.get('email'); }
  get celular() { return this.registerForm.get('celular'); }
  get password() { return this.registerForm.get('password'); }
  get rol() { return this.registerForm.get('rol'); }

  async onSubmit() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    await this.showLoading('Creando cuenta...');

    const payload = {
      name: this.registerForm.value.name,
      email: this.registerForm.value.email,
      celular: this.registerForm.value.celular,
      password: this.registerForm.value.password,
      rol: this.registerForm.value.rol,
    };

    console.log('Registro payload:', payload);

    this.authService.registerUser(
      payload.name,
      payload.email,
      payload.celular,
      payload.password,
      payload.rol
    ).subscribe({
      next: async (res) => {
        console.log('Registro exitoso:', res);
        await this.hideLoading();
        if (res.success) {
          localStorage.setItem('token', res.token); // Puedes usarlo para restringir o mostrar precios
          const usuarioInvitado = {
            id: res.user.id,
            name: res.user.name,
            email: res.user.email,
            role: res.user.rol,
            created_at: new Date().toISOString(),
          };
          localStorage.setItem('user', JSON.stringify(usuarioInvitado));

            this.navCtrl.navigateRoot('/tabs/tab1');

        }
      },
      error: async (err) => {
        console.error('Error en registro:', err);
        await this.hideLoading();
        this.showAlert(
          'Error',
          err?.error?.message || 'No se pudo completar el registro. Verificá los datos.'
        );
      }
    });
  }

  async showLoading(message: string) {
    this.isLoading = true;
    this.loading = await this.loadingCtrl.create({
      message,
      spinner: 'crescent',
      backdropDismiss: false
    });
    await this.loading.present();
  }

  async hideLoading() {
    if (this.loading) {
      await this.loading.dismiss();
      this.loading = null;
    }
    this.isLoading = false;
  }

  async showAlert(title: string, message: string) {
    const alert = await this.alertCtrl.create({
      header: title,
      message,
      buttons: ['OK']
    });
    await alert.present();
  }

  goBack() {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.navCtrl.navigateRoot('/login');
    }
  }

  goToLogin() {
    this.navCtrl.navigateRoot('/login');
  }
}