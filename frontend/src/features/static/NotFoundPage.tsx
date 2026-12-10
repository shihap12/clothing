import { Link } from 'react-router';
import { PageContainer } from '@/components/layout/PageContainer';
import { EmptyState } from '@/components/ui/EmptyState';

export default function NotFoundPage() {
  return (
    <PageContainer>
      <EmptyState title="الصفحة غير موجودة" action={<Link to="/" className="font-bold text-accent">العودة للرئيسية</Link>} />
    </PageContainer>
  );
}
