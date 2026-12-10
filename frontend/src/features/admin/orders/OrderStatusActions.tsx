import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input } from '@/components/ui/Input';
import { ORDER_STATUS_AR, type OrderDetail, type OrderStatus } from '@/types/order';
import { NEXT_STATUSES } from './orderWorkflow';

interface Props {
  order: OrderDetail;
  busy: boolean;
  onStatus: (status: OrderStatus, note?: string) => void;
  onPaid: (paid: boolean) => void;
}

export function OrderStatusActions({ order, busy, onStatus, onPaid }: Props) {
  const [note, setNote] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const next = NEXT_STATUSES[order.status];
  const apply = (s: OrderStatus) => {
    onStatus(s, note || undefined);
    setNote('');
  };
  return (
    <div className="space-y-3">
      <Input placeholder="ملاحظة (اختياري)" aria-label="ملاحظة" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        {next
          .filter((s) => s !== 'cancelled')
          .map((s) => (
            <Button key={s} onClick={() => apply(s)} loading={busy}>
              تحويل إلى: {ORDER_STATUS_AR[s]}
            </Button>
          ))}
        {next.includes('cancelled') && (
          <Button variant="danger" onClick={() => setCancelling(true)} disabled={busy}>
            إلغاء الطلب
          </Button>
        )}
        <Button variant="secondary" onClick={() => onPaid(order.paymentStatus !== 'paid')} disabled={busy}>
          {order.paymentStatus === 'paid' ? 'إلغاء تسجيل الدفع' : 'تسجيل كمدفوع'}
        </Button>
      </div>
      <ConfirmDialog
        open={cancelling}
        title="إلغاء الطلب"
        message="سيتم إلغاء الطلب وإرجاع الكميات إلى المخزون. هل أنت متأكد؟"
        danger
        confirmLabel="إلغاء الطلب"
        onCancel={() => setCancelling(false)}
        onConfirm={() => {
          setCancelling(false);
          apply('cancelled');
        }}
      />
    </div>
  );
}
