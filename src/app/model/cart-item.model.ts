export interface CartItem {
  id: number | string;
  name: string;
  price: number;
  codigos: string;
  url:string;
  quantity: number;
  subtotal: number;
}