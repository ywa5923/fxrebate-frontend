import { FilterableTable, type FTColumnsConfig, type FTFilters, type FTPagination } from '@/components/FilterableTable';
import { apiClient } from '@/lib/api-client';
import { getQueryStringFromSearchParams } from '@/lib/getQueryStringFromSearchParams';
import logger from '@/lib/logger';
import type { SearchParams } from '@/types/SearchParams';

type AdminResource = { id: number | string; [key: string]: unknown };

export default async function AdminResourcePage({
  resource,
  label,
  searchParams,
}: {
  resource: 'site-rebates' | 'icons' | 'newsletters';
  label: string;
  searchParams: Promise<SearchParams<AdminResource>>;
}) {
  const log = logger.child(`control-panel/super-manager/${resource}/page.tsx`);
  const params = await searchParams;
  const queryString = getQueryStringFromSearchParams(params);
  const url = `/${resource}?${queryString}`;
  const response = await apiClient<AdminResource[]>(url, true);

  if (!response?.success || !response.data) {
    log.error(`Error fetching ${resource} list`, { url, message: response?.message });
    throw new Error(response?.message || `Error fetching ${resource} list`);
  }

  if (!response.form_config) {
    log.error(`Error fetching form config for ${resource}`, { url });
    throw new Error('Form config not found');
  }

  return (
    <div className="flex-1 space-y-4">
      <FilterableTable
        propertyNameToDisplay={label}
        data={response.data as AdminResource[]}
        pagination={response.pagination as FTPagination}
        columnsConfig={response.table_columns_config as FTColumnsConfig<AdminResource>}
        filters={response.filters_config as FTFilters<AdminResource>}
        LOCAL_STORAGE_KEY={`${resource}-filters`}
        formConfig={response.form_config}
        getItemUrl={`/${resource}`}
        updateItemUrl={`/${resource}`}
        deleteUrl={`/${resource}`}
      />
    </div>
  );
}
