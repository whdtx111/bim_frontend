import { FetchService } from '~/lib/server/fetch/service'
import { listToTree } from '~/lib/core/helpers/tree'
import { cloneDeep, isEmpty } from 'lodash-es'

const fetchService = new FetchService()

// @ts-ignore
export const useDataTemplateMixStore: any = defineStore('dataTemplateMix', {
  state: () => {
    return {
      templateTree: {
        data: [
          {
            name: 'MES系统对接数据表',
            type: '0',
            id: '1',
            children: [
              {
                name: 'P01_项目需求设计信息',
                id: '1-1',
                type: '1',
                modifyUser: '汪洋',
                version: 'V1'
              },
              {
                name: 'P02_项目需求设计信息',
                id: '1-2',
                type: '1',
                modifyUser: '汪洋',
                version: 'V2'
              },
              {
                name: 'P03_生产工序记录-工序信息',
                id: '1-3',
                type: '1',
                modifyUser: '汪洋',
                version: 'V3'
              },
              {
                name: 'P05_生产数据-浇筑明细表',
                id: '1-4'
              }
            ]
          },
          {
            name: '工程BOM清单',
            id: '2',
            type: '0',
            children: [
              {
                name: 'VL1-M-C 生产制造BOM表',
                id: '2-1',
                type: '2',
                modifyUser: '汪洋',
                version: 'V2',
                detail: '{"template_name":"李四"}'
              },
              {
                name: 'VL1-M-C 现场安装物料表',
                id: '2-2',
                type: '3',
                modifyUser: '汪洋',
                version: 'V3',
                detail: '{"template_name":"张三"}'
              }
            ]
          }
        ],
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
      modelTree: {
        treeData: [],
        listData: []
      }
    }
  },
  actions: {
    async getResourceId(modelId = '') {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return await fetchService.get('/sp/library/searchResouceId.do', {
        branchId: modelId || useRoute().params.modelId
      })
    },
    async getModelTreeData(modelId: string) {
      const { data: commitId } = await this.getResourceId(modelId)
      const params = {
        commitId,
        streamId: useRoute().params.id
      }
      const url = `/bff/psql/assembly/tree`
      const { code, data } = (await fetchService.get(url, params)) as any
      if (code === 200) {
        const modelPartList = data
          .filter((item: any) => Number(item.level) < 2)
          .filter((item: any) => item.id?.toLowerCase() !== 'others')
        this.modelTree = {
          ...this.modelTree,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
          treeData: listToTree(cloneDeep(modelPartList) as any, {
            pid: 'parentId',
            id: 'id'
          }),
          listData: modelPartList ?? ([] as any)
        }
      }
    },
    async getTemplateTree() {
      const params = {
        streamId: useRoute().params.id
      }
      const url = '/sp/newTemplate/filterTemplateList.do'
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
    }
  }
})
