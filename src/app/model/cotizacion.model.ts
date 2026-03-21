export interface CotizacionPayload {
  id_vendedor: number;
  origen?: string;
  fecha_expiracion?: string;
  nombre_empresa?: string;
  sub_total: number;
  descuento?: number;
  observaciones?: string;
  detalle: {
    items: {
      producto: string;
      cantidad: number;
      precio_unitario: number;
    }[];
    condiciones?: {
      forma_pago?: string;
      entrega?: string;
    };
    notas_cliente?: string;
  };
}