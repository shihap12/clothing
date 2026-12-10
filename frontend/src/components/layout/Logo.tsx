import { Link } from 'react-router';
import { useSettings } from '@/hooks/useSettings';

export function Logo() {
  const { data } = useSettings();
  return (
    <Link to="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
      {data?.logo_path ? <img src={data.logo_path} alt="" className="h-8 w-auto" /> : <span className="inline-block h-7 w-7 rounded-lg bg-accent" aria-hidden />}
      <span>{data?.store_name ?? 'المتجر'}</span>
    </Link>
  );
}
