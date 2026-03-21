import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./tabs/tabs.module').then(m => m.TabsPageModule)
  },
  {
    path: 'login',
    loadChildren: () => import('./auth/login/login.module').then( m => m.LoginPageModule)
  },
  {
    path: 'presentation',
    loadChildren: () => import('./auth/presentation/presentation.module').then( m => m.PresentationPageModule)
  },
  {
    path: 'image-modal',
    loadChildren: () => import('./gallery/image-modal/image-modal.module').then( m => m.ImageModalPageModule)
  },
  {
    path: 'historia',
    loadChildren: () => import('./dimemat/historia/historia.module').then( m => m.HistoriaPageModule)
  },
  {
    path: 'register',
    loadChildren: () => import('./auth/register/register.module').then( m => m.RegisterPageModule)
  },
  {
    path: 'cart',
    loadChildren: () => import('./cart/cart.module').then( m => m.CartPageModule)
  },
  {
    path: 'selec-vendedor',
    loadChildren: () => import('./modal/selec-vendedor/selec-vendedor.module').then( m => m.SelecVendedorPageModule)
  },
  {
    path: 'mis-solicitudes',
    loadChildren: () => import('./mis-solicitudes/mis-solicitudes.module').then( m => m.MisSolicitudesPageModule)
  }
];
@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}
