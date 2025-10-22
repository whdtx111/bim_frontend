import { FetchService } from '~/lib/server/fetch/service'
import { listToTree } from '~/lib/core/helpers/tree'
import { cloneDeep, isEmpty } from 'lodash-es'

const fetchService = new FetchService()

export const useDataTemplateMixStore: any = defineStore('dataTemplateMix', {
  state: () => {
    return {
      templateTree: {
        data: [],
        dataList: [],
        projectInfoMetaData: [
          {
            notion: '模板元数据',
            name: '项目名称',
            value: 'projectName',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '项目编号',
            value: 'projectCode',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '项目类型',
            value: 'projectType',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '项目性质',
            value: 'projectNature',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '项目地址',
            value: 'projectAddress',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '建设单位',
            value: 'projectUnit',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '设计单位',
            value: 'projectDesignUnit',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '施工单位',
            value: 'projectConstructUnit',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '工程规模',
            value: 'projectScale',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '工程范围',
            value: 'projectScope',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '功能定位',
            value: 'projectFunctionPosition',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '工程内容',
            value: 'projectContent',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '设计（施工）标段划分',
            value: 'projectDivider',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '道路等级',
            value: 'projectRoadLevel',
            range: '/',
            type: '枚举',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '工程投资及资金来源',
            value: 'projectMoneyResource',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '设计工期',
            value: 'projectDesignPlan',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '起始地名',
            value: 'startPlaceName',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '终点地名',
            value: 'endPlaceName',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '起始桩号',
            value: 'startPile',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '终点桩号',
            value: 'endPile',
            range: '/',
            type: '字符串',
            unit: '/'
          }
        ],
        templateMetaData: [
          {
            notion: '模板元数据',
            name: '模板名称',
            value: 'template_name',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '模板类型',
            value: 'template_type',
            range: '数据交换模板',
            type: '枚举',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '模板版本',
            value: 'template_version',
            range: 'V1-',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '批准单位',
            value: 'template_unit',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '发布时间',
            value: 'template_publishDate',
            range: '时间范围',
            type: '时间',
            unit: '年月日'
          },
          {
            notion: '模板元数据',
            name: '类别描述',
            value: 'type_desc',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '类型系统',
            value: 'type_system',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '类型',
            value: 'type',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '是否能使用',
            value: 'useable',
            range: '/',
            type: '枚举',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '模板提供者',
            value: 'template_provider',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '模板提供者联系方式',
            value: 'provider_contact',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: '模板管理者',
            value: 'template_manager',
            range: '/',
            type: '字符串',
            unit: '/'
          },
          {
            notion: '模板元数据',
            name: 'CN-IFC信息',
            value: 'cn-ifc_info',
            range: '/',
            type: '字符串',
            unit: '/'
          }
        ],
        typeMap: {
          0: '0', //文件夹
          1: '1', //wbs模板
          2: '2', //bom模板 => 生产制造bom
          3: '3', //bom模板 => 现场安装bom
          4: '4' //自定义模板
        },
        typeNameList: [
          { type: '0', name: '文件夹' },
          { type: '1', name: 'wbs模板' },
          { type: '2', name: '生产制造BOM' },
          { type: '3', name: '现场安装BOM' },
          { type: '4', name: '自定义模板' }
        ],
        props: {
          label: 'name',
          value: 'id'
        },
        currentNode: {},
        currentBindPartProperties: []
      },
      customTable: {
        data: [],
        dataClone: [],
        columns: [],
        sheets: [],
        sheetName: '',
        loading: false
      },
      bomTable: {
        data: [],
        dataClone: [],
        columns: [],
        loading: false,
        ref: ''
      }
    }
  },
  getters: {
    currentTreeNodeData(state: any) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return state.templateTree.currentNode?.data ?? {}
    },
    isBomType(state) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      return ['2', '3'].includes(state.currentTreeNodeData?.type?.toString())
    },
    isCustomType(state) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      return ['4'].includes(state.currentTreeNodeData?.type?.toString())
    },
    currentTableData(state) {
      if (state.isBomType) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return state.bomTable.data ?? []
      }
      if (state.isCustomType) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return (state.customTable.data ?? []).filter(
          (item: any) => item.sheetName === state.customTable.sheetName
        )
      }
    },
    currentTableColumn(state) {
      let result = []
      const {
        templateTree: { currentBindPartProperties },
        isBomType,
        isCustomType,
        bomTable,
        customTable
      } = state
      if (isBomType) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        result = bomTable.columns
      }
      if (isCustomType) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        result = customTable.columns
      }

      const handlePropertyExist = (data: any) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return data.map((item: any) => {
          if (item.children) {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-return
            item.children = handlePropertyExist(item.children)
            // eslint-disable-next-line @typescript-eslint/no-unsafe-return
            return { ...item }
          }
          // eslint-disable-next-line @typescript-eslint/no-unsafe-return
          return {
            ...item,
            isExistInProperty: currentBindPartProperties.includes(item.title)
          }
        })
      }

      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return handlePropertyExist(result)
    }
  },
  actions: {
    async getResourceId(modelId = '') {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return await fetchService.get('/sp/library/searchResouceId.do', {
        branchId: modelId || useRoute().params.modelId
      })
    },
    async getTemplateTree() {
      const { id: streamId, modelId: branchId } = useRoute().params
      const params = {
        streamId,
        branchId
      }
      const url = '/sp/newTemplate/getTemplateListByStreamId.do'
      const { success, data } = (await fetchService.get(url, params)) as any
      if (success) {
        const { currentNode } = this.templateTree
        //更新当前选择
        if (!isEmpty(currentNode)) {
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          // @ts-ignore
          currentNode.data = data.find((item: any) => item.id === currentNode.data.id)
        }
        this.templateTree = {
          ...unref(this.templateTree),
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
          data: listToTree(cloneDeep(data)),
          dataList: data,
          currentNode
        }
      }
    },
    async getBindPartTreeById() {
      try {
        const { id: streamId, modelId: branchId } = useRoute().params
        const params = {
          templateId: this.currentTreeNodeData.id,
          streamId,
          branchId
        }
        const url = `/sp/newTemplate/getElementByTemplateId.do`
        const { success, data } = (await fetchService.get(url, params)) as any
        if (success) {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-return
          return data?.element ?? []
        }
      } catch (e) {
        return []
      }
    },
    //根据部件多个objId批量查属性
    async getTreePropertyByObjIds(objIds: any) {
      try {
        const { id: streamId, modelId: branchId } = useRoute().params
        const params = {
          streamId,
          branchId,
          objIds
        }
        const { success, data } = (await fetchService.post(
          '/sp/exp/instances/getExpInstancesDetailByObjIds.do',
          params
        )) as any
        if (success) {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-return
          return data
        }
      } catch (e) {
        return []
      }
    },
    //获取用户属性
    async getUserProperties() {
      try {
        const url = `/sp/library/getAllLibraryFilter.do`
        const { success, data } = (await fetchService.get(url)) as any
        if (success) {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-return
          return data
        }
      } catch (e) {
        return []
      }
    },
    //获取部件所有属性 给表头判断状态
    async getPartProperties() {
      const element = await this.getBindPartTreeById()
      const partObjIdList = element
        .filter((item: any) => Number(item.level) === 1)
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        ?.map((item: any) => item.objId)
      const partProperties = await this.getTreePropertyByObjIds(partObjIdList)
      const userProperties = await this.getUserProperties()
      const partPropertyNameList = partProperties.reduce((acc: any, cur: any) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        acc = acc.concat(cur.parameters?.map((item: any) => item.name))
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return acc
      }, [])
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return [
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        ...new Set(partPropertyNameList),
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        ...userProperties.map((item: any) => item.name)
      ]
    },
    async getTableColumn() {
      try {
        const { id, type } = this.currentTreeNodeData
        const { id: streamId, modelId: branchId } = useRoute().params
        const params = {
          id,
          type,
          streamId,
          branchId
        }
        const url = '/sp/newTemplate/parseTemplateFileToJson.do'
        const { success, data } = (await fetchService.get(url, params)) as any
        if (success) {
          if (this.isBomType) {
            this.bomTable = {
              ...unref(this.bomTable),
              columns: data
            }
          }
          if (this.isCustomType) {
            const [{ name: sheetName = '', data: columns }] = data.sheets ?? []
            this.customTable = {
              ...unref(this.customTable),
              sheets: data ? [data] : [],
              sheetName,
              columns
            }
          }
        }
      } catch (e) {
        if (this.isBomType) {
          this.bomTable = {
            ...unref(this.bomTable),
            columns: []
          }
        }
        if (this.isCustomType) {
          this.customTable = {
            ...unref(this.customTable),
            sheets: [],
            columns: []
          }
        }
      }
    },
    setTableData(data = []) {
      if (this.isBomType) {
        this.bomTable = {
          ...unref(this.bomTable),
          data,
          dataClone: cloneDeep(data)
        }
      }
      if (this.isCustomType) {
        const { sheetName } = this.customTable
        const dataClone = cloneDeep(
          sheetName ? data.filter((item: any) => item.sheetName === sheetName) : data
        )
        this.customTable = {
          ...unref(this.customTable),
          data,
          dataClone
        }
      }
    },
    async getTableData() {
      try {
        this.bomTable = {
          ...unref(this.bomTable),
          loading: true
        }
        const { id: streamId, modelId: branchId } = useRoute().params
        const { id: templateId, pluginBoomsId, type } = this.currentTreeNodeData
        const params = {
          templateId,
          streamId,
          branchId,
          pluginBoomsId,
          type
        }
        const url = this.isBomType
          ? '/bff/psql/exportTemplateExcel'
          : '/sp/templateData/getData'
        const { success, data, message } = (await fetchService.get(url, params)) as any
        if (success) {
          const { data: bomTableData } = data
          this.setTableData(bomTableData)
        } else {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
          ElMessage.error(message)
          this.bomTable = {
            ...unref(this.bomTable),
            data: []
          }
        }
      } catch (e) {
        this.bomTable = {
          ...unref(this.bomTable),
          data: []
        }
      } finally {
        this.bomTable = {
          ...unref(this.bomTable),
          loading: false
        }
      }
    }
  }
})
