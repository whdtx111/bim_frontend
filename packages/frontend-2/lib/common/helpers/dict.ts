interface LabelEnum {
  label: string
  value: string | number
}

const EbsTypeList: Array<LabelEnum> = [
  { label: '路基工程', value: 'SubgradeEngineering' },
  { label: '路面工程', value: 'PavementEngineering' },
  { label: '公路工程', value: 'HighwayEngineering' },
  { label: '桥梁工程', value: 'BridgeEngineering' },
  { label: '隧道工程', value: 'TunnelEngineering' },
  { label: '绿化及声屏障工程', value: 'GreeningWorks' },
  { label: '交通机电工程', value: 'TrafficElectricalEngineering' },
  { label: '其他', value: 'others' }
]

const EbsAuthList: Array<LabelEnum> = [
  { label: '所有人', value: 'all' },
  { label: '仅自己', value: 'oneself' }
]

const EbsSourceList: Array<LabelEnum> = [
  { label: 'SMARTLINK', value: 'SMARTLINK' },
  { label: '用户', value: 'user' }
]

const EbsStatus: Array<LabelEnum> = [
  { label: '已发布', value: '1' },
  { label: '待发布', value: '0' }
]

export const useDict = () => {
  return {
    EbsTypeList,
    EbsAuthList,
    EbsSourceList,
    EbsStatus,
    system: [
      { label: 'Revit 2020', value: 'Revit2020' },
      { label: 'Revit 2021', value: 'Revit2021' },
      { label: 'Revit 2022', value: 'Revit2022' },
      { label: 'Revit 2023', value: 'Revit2023' },
      { label: 'Revit 2024', value: 'Revit2024' },
      { label: 'Revit 2025', value: 'Revit2025' }
    ],
    loi: [
      { label: '100', value: '100' },
      { label: '200', value: '200' },
      { label: '300', value: '300' },
      { label: '400', value: '400' },
      { label: '500', value: '500' }
    ],
    validateRule: [
      { label: '是否存在', value: 'IsDefined' },
      { label: '包含', value: 'In' },
      { label: '等于', value: 'Equals' },
      { label: '大于', value: 'GreaterThan' },
      { label: '小于', value: 'LessThan' },
      { label: '范围', value: 'Between' }
    ]
  }
}
