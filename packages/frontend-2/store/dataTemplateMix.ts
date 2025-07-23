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
        currentNode: {}
      },
      customTable: {
        data: [],
        columns: [],
        sheets: [],
        loading: false
      },
      bomTable: {
        data: [],
        columns: [],
        loading: false,
        ref: ''
      }
    }
  },
  getters: {
    currentTreeNodeData(state) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return state.templateTree.currentNode.data
    },
    isBomType(state) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      return ['2', '3'].includes(state.currentTreeNodeData.type?.toString())
    },
    isCustomType(state) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      return ['4'].includes(state.currentTreeNodeData.type?.toString())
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
      const params = {
        streamId: useRoute().params.id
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
    async getCustomTableColumn() {
      const params = {
        id: this.currentTreeNodeData.id
      }
      const url = '/sp/newTemplate/parseTemplateFileToJson.do1111'
      const { success, data } = (await fetchService.get(url, params)) as any
      if (success) {
        this.customTable = {
          ...unref(this.customTable),
          columns: data
        }
      }
    },
    async getBomTableColumn() {
      try {
        const params = {
          id: this.currentTreeNodeData.id
        }
        const url = '/sp/newTemplate/parseTemplateFileToJson.do'
        const { success, data } = (await fetchService.get(url, params)) as any
        if (success) {
          this.bomTable = {
            ...unref(this.bomTable),
            columns: data
          }
        }
      } catch (e) {
        this.bomTable = {
          ...unref(this.bomTable),
          columns: []
        }
      }
    },
    async getBomTableData() {
      try {
        this.bomTable = {
          ...unref(this.bomTable),
          loading: true
        }
        const { id: streamId, modelId: branchId } = useRoute().params
        const { id: templateId, pluginBoomsId } = this.currentTreeNodeData
        const params = {
          templateId,
          streamId,
          branchId,
          pluginBoomsId //: '3e383e54-7ed8-41aa-9a07-ffcacc648b75'
        }
        const url = '/bff/psql/template/export/bom'
        const { success, data, message } = (await fetchService.get(url, params)) as any
        if (success) {
          const { data: bomTableData, headers } = data
          this.bomTable = {
            ...unref(this.bomTable),
            data: bomTableData
          }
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
