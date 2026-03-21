import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {Platform,MenuController  } from '@ionic/angular/standalone';
import { register } from 'swiper/element/bundle';
import { IonicModule, NavController } from '@ionic/angular';

@Component({
  selector: 'app-presentation',
  templateUrl: './presentation.page.html',
  styleUrls: ['./presentation.page.scss'],
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA], // 👈 esto permite usar web components como <swiper-container>
  imports: [CommonModule, FormsModule]
})
export class PresentationPage implements OnInit {
slides = [
  {
    img: "assets/onboarding/logo.png",
    title: "Descubre nuestro catálogo",
    desc: "Accede a un catálogo completo de material escolar al por mayor para tu libreria. Encuentra lo que necesitas en segundos."
  },
  {
    img: "assets/onboarding/logo.png",
    title: "Administra tus pedidos con facilidad",
    desc: "Solicita, rastrea y gestiona tus pedidos en un solo lugar. Optimiza tu tiempo con nuestra plataforma intuitiva."
  },
  {
    img: "assets/onboarding/logo.png",
    title: "Conectamos conocimiento con soluciones",
    desc: "Trabajamos contigo para ofrecer material escolar de novedad y servicios eficientes de logistica que fortalecen tu negocio."
  }
];



  constructor(private platform: Platform,public nav:NavController, private menuCtrl: MenuController) {
  this.menuCtrl.enable(false);
      register(); // 👈 REGISTRO AQUÍ

   }

  ngOnInit() {
  }
skip() {
  this.nav.navigateRoot('/login');
}

skipInvitado() {
  const usuarioInvitado = {
    id: 0,
    name: 'Invitado',
    email: 'invitado@dimemat.com',
    role: 'guest',
    created_at: new Date().toISOString(),
  };

  // Guardar el usuario simulado en localStorage
  localStorage.setItem('user', JSON.stringify(usuarioInvitado));
  localStorage.setItem('token', 'invitado'); // Puedes usarlo para restringir o mostrar precios

  // Redirigir al login o a otra página directamente
  this.nav.navigateRoot('/tabs/tab1');
}
}
