import AdminResourcePage from '@/components/FilterableTable/AdminResourcePage';
import type { SearchParams } from '@/types/SearchParams';

type IconRow = { id: number | string; [key: string]: unknown };

export default function IconsPage({ searchParams }: { searchParams: Promise<SearchParams<IconRow>> }) {
  return <AdminResourcePage resource="icons" label="Icons" searchParams={searchParams} />;
}
