import {
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  globalFilteringFeature,
  rowPaginationFeature,
  tableFeatures,
} from '@tanstack/react-table'

const clientListTableConfig = {
  columnFilteringFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
}

export const clientListTableFeatures = tableFeatures(clientListTableConfig)

export function createClientListTableFeatures<TMeta extends object>() {
  return tableFeatures({ ...clientListTableConfig, tableMeta: {} as TMeta })
}

export const serverListTableFeatures = tableFeatures({})

export function createServerListTableFeatures<TMeta extends object>() {
  return tableFeatures({ tableMeta: {} as TMeta })
}
