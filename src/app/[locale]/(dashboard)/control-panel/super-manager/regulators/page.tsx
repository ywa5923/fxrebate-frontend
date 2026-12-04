import { FilterableTable, FTColumnsConfig, FTFilters, FTPagination } from '@/components/FilterableTable';
import { apiClient } from '@/lib/api-client';
import logger from '@/lib/logger';
import { getQueryStringFromSearchParams } from '@/lib/getQueryStringFromSearchParams';
import { Regulator } from '@/types';
import { SearchParams } from '@/types/SearchParams';

interface RegulatorsPageProps {
  searchParams: Promise<SearchParams<Regulator>>;
}

export default async function RegulatorsPage({ searchParams }: RegulatorsPageProps) {
  const log = logger.child('control-panel/super-manager/regulators/page.tsx');
  const params = await searchParams;
  const queryString = getQueryStringFromSearchParams(params);
  const url = `/regulators?${queryString}`;

  log.debug('Fetching regulators list', { url });
  const response = await apiClient<Regulator[]>(url, true);

  if (!response?.success || !response?.data) {
    log.error('Error fetching regulators list', { url, message: response?.message });
    throw new Error(response?.message || 'Error fetching regulators list');
  }

  if (!response.form_config) {
    log.error('Error fetching form config for regulators', { url, message: 'Form config not found' });
    throw new Error('Form config not found');
  }

  return (
    <div className="flex-1 space-y-4">
      <FilterableTable
        propertyNameToDisplay="Regulators"
        data={response.data as unknown as Regulator[]}
        pagination={response.pagination as unknown as FTPagination}
        columnsConfig={response.table_columns_config as unknown as FTColumnsConfig<Regulator>}
        filters={response.filters_config as unknown as FTFilters<Regulator>}
        LOCAL_STORAGE_KEY="regulators-filters"
        formConfig={response.form_config}
        getItemUrl="/regulators"
        updateItemUrl="/regulators"
        deleteUrl="/regulators"
      />
    </div>
  );
}
