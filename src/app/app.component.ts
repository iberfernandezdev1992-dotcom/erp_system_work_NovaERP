import { Component } from '@angular/core';
import { Keyboard } from '@capacitor/keyboard';
import { PushNotifications } from '@capacitor/push-notifications';
import { IonicModule, NavController } from '@ionic/angular';
import { AdministrationService } from './service/administration.service';
import { FirebaseMessaging } from '@capacitor-firebase/messaging';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  valueTokenFirebase: any;
  constructor(public nav: NavController,
    private service: AdministrationService
  ) {

    const token = localStorage.getItem('token');
    Keyboard.setScroll({ isDisabled: false });
    Keyboard.addListener('keyboardWillShow', () => {
      document.body.classList.add('keyboard-open');
    });
    Keyboard.addListener('keyboardWillHide', () => {
      document.body.classList.remove('keyboard-open');
    });
    this.loadNoti();
    // Si no hay token, ir a la presentación
    if (!token) {
      this.nav.navigateRoot('/presentation');
    } else {
      this.nav.navigateRoot('/');
    }
  }


async loadNoti() {
  console.log("aquí en notificaciones!");

  await PushNotifications.addListener('registrationError', err => {
    console.error('Error de registro FCM', err);
  });

  await PushNotifications.addListener('pushNotificationReceived', notification => {
    console.log('Notificación recibida', notification);
  });

  await PushNotifications.addListener('pushNotificationActionPerformed', notification => {
    console.log('Acción de notificación', notification);
  });

  let permStatus = await PushNotifications.checkPermissions();

  if (permStatus.receive === 'prompt') {
    permStatus = await PushNotifications.requestPermissions();
  }

  if (permStatus.receive !== 'granted') {
    throw new Error('Permisos denegados por el usuario');
  }

  await PushNotifications.register();

  PushNotifications.addListener('registration', async (token) => {
    console.log("Token registrado en Firebase", token.value);
    this.valueTokenFirebase = token.value;

    // Guardar el token si es necesario
    localStorage.setItem("player_id", token.value);

    // 🔔 Suscribirse al topic "all"
    try {
      await FirebaseMessaging.subscribeToTopic({ topic: 'all' });
      console.log("Suscrito al topic 'all'");
    } catch (error) {
      console.error("Error al suscribirse al topic:", error);
    }
  });
}

}
