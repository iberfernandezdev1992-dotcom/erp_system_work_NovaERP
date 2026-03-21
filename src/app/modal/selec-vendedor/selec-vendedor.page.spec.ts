import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelecVendedorPage } from './selec-vendedor.page';

describe('SelecVendedorPage', () => {
  let component: SelecVendedorPage;
  let fixture: ComponentFixture<SelecVendedorPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SelecVendedorPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
