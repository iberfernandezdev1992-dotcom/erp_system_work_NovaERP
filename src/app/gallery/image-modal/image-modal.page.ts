import { CommonModule } from '@angular/common';
import { Component, Input, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { IonicModule, ModalController } from '@ionic/angular';
import * as Hammer from 'hammerjs';

@Component({
  selector: 'app-image-modal',
  templateUrl: './image-modal.page.html',
  styleUrls: ['./image-modal.page.scss'],
  imports: [IonicModule, CommonModule],
})
export class ImageModalPage implements AfterViewInit {
  @Input() producto: any;
  @ViewChild('zoomContainer') zoomContainer!: ElementRef;

  workOnline: boolean = true;

  // Zoom & pan
  scale = 1;
  lastScale = 1;
  posX = 0;
  posY = 0;
  lastPosX = 0;
  lastPosY = 0;

  activeIndex = 0; // imagen visible

  constructor(private modalCtrl: ModalController) {
    const savedMode = localStorage.getItem('workOnline');
    this.workOnline = savedMode ? savedMode === 'true' : true;
  }

  ngAfterViewInit() {
    if (!this.zoomContainer) return;

    const hammer = new Hammer(this.zoomContainer.nativeElement);

    hammer.get('pinch').set({ enable: true });
    hammer.get('pan').set({ direction: Hammer.DIRECTION_ALL });
    hammer.get('swipe').set({ direction: Hammer.DIRECTION_HORIZONTAL });

    // Pinch: zoom
    hammer.on('pinch', (ev: any) => {
      let newScale = this.lastScale * ev.scale;
      this.scale = Math.min(Math.max(newScale, 1), 3); // limitar zoom entre 1 y 3
      this.updateTransform();
    });

    hammer.on('pinchend', () => {
      this.lastScale = this.scale;
    });

    // Pan solo si zoom >1
    hammer.on('pan', (ev: any) => {
      if (this.scale <= 1) return;
      this.posX = this.lastPosX + ev.deltaX;
      this.posY = this.lastPosY + ev.deltaY;
      this.updateTransform();
    });

    hammer.on('panend', () => {
      this.lastPosX = this.posX;
      this.lastPosY = this.posY;
    });

    // Swipe para cambiar imagen
    hammer.on('swipeleft', () => this.nextImage());
    hammer.on('swiperight', () => this.prevImage());
  }

  // Actualizar transform de la imagen activa
  updateTransform() {
    const images = this.zoomContainer.nativeElement.querySelectorAll('.slider-image');
    images.forEach((img: HTMLElement, i: number) => {
      if (i === this.activeIndex) {
        img.style.transform = `scale(${this.scale}) translate(${this.posX / this.scale}px, ${this.posY / this.scale}px)`;
      } else {
        img.style.transform = 'none';
      }
    });
  }

  // Navegación entre imágenes
  goToImage(index: number) {
    if (index < 0 || index >= (this.producto.galeria?.length || 1)) return;
    this.activeIndex = index;
    this.resetZoom();
  }

  nextImage() {
    const maxIndex = (this.producto.galeria?.length || 1) - 1;
    this.activeIndex = this.activeIndex < maxIndex ? this.activeIndex + 1 : maxIndex;
    this.resetZoom();
  }

  prevImage() {
    this.activeIndex = this.activeIndex > 0 ? this.activeIndex - 1 : 0;
    this.resetZoom();
  }

  // Reset zoom y posición
  resetZoom() {
    this.scale = 1;
    this.lastScale = 1;
    this.posX = 0;
    this.posY = 0;
    this.lastPosX = 0;
    this.lastPosY = 0;
    this.updateTransform();
  }

  cerrarModal() {
    this.modalCtrl.dismiss();
  }
}
