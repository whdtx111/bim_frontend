interface LabelEnum {
  label: string
  value: string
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
  { label: 'SMARTLINK', value: 'smartLink' },
  { label: '用户', value: 'user' }
]

const EbsStaus: Array<LabelEnum> = [
  { label: '已发布', value: 'released' },
  { label: '待发布', value: 'unReleased' }
]

export { EbsTypeList, EbsAuthList, EbsSourceList, EbsStaus }
