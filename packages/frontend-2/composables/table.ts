export const useModelTableData = () =>
  useState('global-model-table', () => ({
    tableHadel: [] as any,
    tableList: [] as any,
    filterHeader: [] as any,
    header: [] as any,
    headerChecked: [] as any
  }))
