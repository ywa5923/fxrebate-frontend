import AdminResourcePage from '@/components/FilterableTable/AdminResourcePage';
import type { SearchParams } from '@/types/SearchParams';

type SiteRebateRow = { id: number | string; [key: string]: unknown };

export default function SiteRebatesPage({ searchParams }: { searchParams: Promise<SearchParams<SiteRebateRow>> }) {
  return <AdminResourcePage resource="site-rebates" label="Website Registrations" searchParams={searchParams} />;
}
