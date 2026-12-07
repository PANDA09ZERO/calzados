const WA_NUMBER = localStorage.getItem('wa_number') || '51987654321';

export const formatPrice = (price: number | string) => {
  const n = typeof price === 'string' ? parseFloat(price) : Number(price);
  if (!isFinite(n)) return 'S/ 0.00';
  return `S/ ${n.toFixed(2)}`;
};

export const formatDate = (date: string | Date) => {
  return new Date(date).toLocaleDateString('es-PE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatDateTime = (date: string | Date) => {
  return new Date(date).toLocaleString('es-PE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const buildWhatsAppLink = (message: string) => {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
};

export const orderStateLabels: Record<string, string> = {
  pendiente: 'Pendiente',
  confirmado: 'Confirmado',
  preparando: 'Preparando',
  listo_entrega: 'Listo para entrega',
  entregado: 'Entregado',
  cancelado: 'Cancelado'
};

export const orderStateColors: Record<string, string> = {
  pendiente: 'bg-yellow-100 text-yellow-800',
  confirmado: 'bg-blue-100 text-blue-800',
  preparando: 'bg-purple-100 text-purple-800',
  listo_entrega: 'bg-indigo-100 text-indigo-800',
  entregado: 'bg-green-100 text-green-800',
  cancelado: 'bg-red-100 text-red-800'
};

export const buildOrderWhatsAppMessage = (order: any) => {
  const itemsText = (order.items || [])
    .map((i: any) =>
      `- ${i.producto?.nombre || ''} (${i.variante?.talla || ''}/${i.variante?.color || ''}): ${i.cantidad} x S/ ${i.precioUnitario}`
    )
    .join('%0A');
  return `¡Hola! Quiero confirmar mi pedido ${order.codigo}.%0A%0A${itemsText}%0A%0ATotal: S/ ${order.total}`;
};

export const downloadJSON = (data: unknown, filename: string) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};