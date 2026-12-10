import type { ReactNode } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';

export function AuthCard({ title, children, footer }: { title: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <PageContainer className="max-w-md">
      <div className="rounded-2xl bg-white p-6 shadow-card sm:p-8">
        <h1 className="mb-6 text-2xl font-extrabold">{title}</h1>
        {children}
      </div>
      {footer && <div className="mt-4 text-center text-sm text-ink-soft">{footer}</div>}
    </PageContainer>
  );
}
