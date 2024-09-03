export const useModelTableData = () =>
  useState('global-model-table', () => {
    const disabledEditColumnProps = ['elementId','category','type']
    const disabledEditColumns = disabledEditColumnProps.map((property : string) => {
      return {
        prop: property,
        label: property,
        width : '100',
        minWidth : '100',
        fixed : 'left'
      }
    })
    return {
      tableHeader: [] as any,
      tableList: [] as any,
      tableCellEditable : [],
      tableCellIsTemp : [],
      filterHeader : [],
      disabledEditColumnProps,
      disabledEditColumns,
      loading : false,
      header: [] as any,
      headerChecked: [] as any
    }
  })
