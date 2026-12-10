import { Link } from 'react-router';
import { useCart } from '@/features/cart/hooks/useCart';
import { BagIcon } from '../ui/icons';

export function CartLink() {
  const { count } = useCart();
  return (
    <Link to="/cart" className="relative rounded-xl p-2 hover:bg-sand-100" aria-label={`السلة (${count})`}>
      <BagIcon />
      {count > 0 && (
        <span className="absolute -end-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-white">{count}</span>
      )}
    </Link>
  );
}
