import { useParams } from 'react-router';
import { PageContainer } from '@/components/layout/PageContainer';
import { Skeleton } from '@/components/ui/Skeleton';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useSettings } from '@/hooks/useSettings';

const TITLES = { about: 'من نحن', contact: 'تواصل معنا', policies: 'السياسات' } as const;
type PageKey = keyof typeof TITLES;

/** Plain-text pages editable from settings (rendered as text, never as HTML). */
export default function StaticPage() {
  const key = (useParams().page ?? 'about') as PageKey;
  const { data } = useSettings();
  const title = TITLES[key] ?? TITLES.about;
  useDocumentTitle(title);
  return (
    <PageContainer className="max-w-3xl">
      <h1 className="mb-6 text-3xl font-extrabold">{title}</h1>
      {!data ? <Skeleton className="h-40" /> : <div className="whitespace-pre-line rounded-2xl bg-white p-6 leading-loose shadow-card">{data.pages[key] ?? ''}</div>}
      {key === 'contact' && data && (
        <dl className="mt-6 grid gap-2 rounded-2xl bg-white p-6 shadow-card sm:grid-cols-2">
          {data.contact_info.phone && (<><dt className="font-bold">الهاتف</dt><dd dir="ltr" className="text-end">{data.contact_info.phone}</dd></>)}
          {data.contact_info.email && (<><dt className="font-bold">البريد</dt><dd>{data.contact_info.email}</dd></>)}
          {data.contact_info.address && (<><dt className="font-bold">العنوان</dt><dd>{data.contact_info.address}</dd></>)}
          {data.contact_info.hours && (<><dt className="font-bold">ساعات العمل</dt><dd>{data.contact_info.hours}</dd></>)}
        </dl>
      )}
    </PageContainer>
  );
}
