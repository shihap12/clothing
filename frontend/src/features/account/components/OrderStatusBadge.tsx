import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { ORDER_STATUS_AR, type OrderStatus } from '@/types/order';

const TONE: Record<OrderStatus, BadgeTone> = { pending: 'warning', confirmed: 'info', shipped: 'accent', delivered: 'success', cancelled: 'danger' };

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={TONE[status]}>{ORDER_STATUS_AR[status]}</Badge>;
}
