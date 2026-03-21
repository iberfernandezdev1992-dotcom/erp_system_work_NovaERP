import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-historia',
  templateUrl: './historia.page.html',
  styleUrls: ['./historia.page.scss'],
    imports: [
      IonicModule,
    CommonModule,
    
  ],
   standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],

})
export class HistoriaPage implements OnInit {

  constructor() { }

  ngOnInit() {
  }

}
