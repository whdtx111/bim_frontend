export const classify = [
    { label: '配件', value: '配件' },
    { label: '声音的', value: '声音的' },
    { label: '空气流通', value: '空气流通' },
    { label: '认证', value: '认证' },
    { label: '分类', value: '分类' },
    { label: '沟通', value: '沟通' },
    { label: '概念建造', value: '概念建造' },
    { label: '数据测试', value: '数据测试' },
    { label: '尺寸', value: '尺寸' },
    { label: '电气', value: '电气' },
    { label: '环境', value: '环境' },
    { label: '消防', value: '消防' },
    { label: '绿色建筑', value: '绿色建筑' },
    { label: '液压', value: '液压' },
    { label: '身份数据', value: '身份数据' },
    { label: 'IFC', value: 'IFC' },
    { label: '安装', value: '安装' },
    { label: '灯光', value: '灯光' },
    { label: '维护', value: '维护' },
    { label: '材料', value: '材料' },
    { label: '操作', value: '操作' },
    { label: '其他', value: '其他' },
    { label: '规划', value: '规划' },
    { label: '水暖', value: '水暖' },
    { label: '法规', value: '法规' },
    { label: '需求', value: '需求' },
    { label: '结构', value: '结构' },
    { label: '热气流', value: '热气流' },
]

export const units = [
    { label: '无', value: '无' },
    { label: '/', value: '/' },
    { label: 'mm', value: 'mm' },
    { label: '%', value: '%' },
    { label: 'C', value: 'C' },
    { label: 'MPa', value: 'MPa' },
    { label: 'cm', value: 'cm' },
    { label: 'm', value: 'm' },
    { label: 'm2', value: 'm2' },
    { label: 'kN/m3', value: 'kN/m3' },
    { label: 'kg', value: 'kg' },
    { label: '1/[c]', value: '1/[c]' }
]

export const type = [
    { label: '数字', value: '数字' },
    { label: '文本', value: '文本' },
    { label: '布尔值', value: '布尔值' },
    { label: '日期和时间', value: '日期和时间' },
    { label: '字符串', value: '字符串' },
    { label: 'URL', value: 'URL' },
    { label: '整数', value: '整数' },
    { label: '表格', value: '表格' }
]

export const params = [
    { label: '全局项目参数', value: '全局项目参数' },
    { label: '专业（系统）', value: '专业（系统）' },
    { label: '对象', value: '对象' }
]

export const paramsGroup = [
    { label: '项目信息', value: '项目信息' },
    { label: '标识信息-分类编码', value: '标识信息-分类编码' },
    { label: '时间属性', value: '时间属性' },
    { label: '施工信息', value: '施工信息' },
    { label: '功能系统属性', value: '功能系统属性' },
    { label: '资产属性-竣工验收', value: '资产属性-竣工验收' },
    { label: '资产属性-资产运维', value: '资产属性-资产运维' },
    { label: '产品属性-技术规格', value: '产品属性-技术规格' },
    { label: '费用属性', value: '费用属性' },
    { label: '产品属性-物理特征', value: '产品属性-物理特征' },
    { label: '标识属性-元数据', value: '标识属性-元数据' }
]

export const bims = [
    { label: 'Revit类型参数', value: 'Revit类型参数' },
    { label: 'Revit属性参数', value: 'Revit属性参数' },
    { label: 'CAD参数', value: 'CAD参数' }
]

export interface RuleForm{
    name: string        //名称
    version: string     //版本
    detail: string        //描述
    units: string        //单位
    dataType: string        //数据类型
    bimType: string     //bim数据类型
    parameterType: string       //参数类型
    parameters: string       //参数组
    value?: string      //属性值
}