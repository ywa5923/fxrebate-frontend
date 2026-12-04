import AdminResourcePage from '@/components/FilterableTable/AdminResourcePage';
import type { SearchParams } from '@/types/SearchParams';

type NewsletterRow = { id: number | string; [key: string]: unknown };

export default function NewslettersPage({ searchParams }: { searchParams: Promise<SearchParams<NewsletterRow>> }) {
  return <AdminResourcePage resource="newsletters" label="Newsletters" searchParams={searchParams} />;
}
