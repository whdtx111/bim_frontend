import { defineStore } from 'pinia'
import { FetchService } from '~/lib/server/fetch/service'
import { componentTree } from '~~/lib/auth/services/template'
import { TreeNode } from '~/lib/common/helpers/sceneExplorer'
import { groupBy } from 'lodash-es'

const fetchService = new FetchService()

export const useAppStore = defineStore('SMART_LINKS', {
  state: () => {
    return {
      templateTree: [],
      templateTreeList: [],
      templateSelect: {},
      templateId: '',
      wbsSelect: {},
      wbsCode: '',
      wbsGroup: '',
      wbsGroupCode: '',
      //wbs层级
      wbsLvList: [],
      //关联过的wbs
      wbsAllRelated: [],
      elementList: {},
      elementTree: [],
      wbsTree: [],
      aiMatchElementWbsList: [],
      projectInfo: {},
      modelInfo: {},
      dict: [],
      dictSelect: {},
      dictSelectMap: {
        units: 'units',
        dataType: 'dataTypeEn',
        type: 'type',
        parameterType: 'parameterType',
        lod: 'lod',
        parameters: 'parameters',
        revitParameters: 'revitParametersEn',
        category: 'category',
        tag: 'tag'
      },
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
      metaData: [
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
      weldIds: Set<string>,
      grids: Set<string>,
      isBoxSelect: false
    }
  },
  getters: {
    projectId() {
      const route = useRoute()
      return (route.params.id || '') as string
    },
    modelId() {
      const route = useRoute()
      return (route.params.modelId || '') as string
    }
  },
  actions: {
    async getElementTree(modelId: string) {
      //TODO: 这里可能有取出几个resourceID的情况, 之后考虑
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const { data: commitId } = await this.getResourceId(modelId)
      const elementId = await this.getAllElementId()
      const params = {
        commitId,
        streamId: useRoute().params.id
      }
      console.log('params:', params)
      const elementList: { [key: string]: TreeNode } = {}
      const elementIdList: { [key: string]: string } = {}
      const body = await componentTree(params)
      const data: TreeNode[] = body.data

      const items: TreeNode[] = []
      const nodeList: { [key: string]: TreeNode } = {}

      for (const one of data) {
        nodeList[one.id] = one
        one.resourceId = commitId
        one.isRelation = elementId.includes(one.label)
        const parent = data.find((x) => x.id === one.parentId)
        if (parent) {
          if (!parent.children) {
            parent.children = []
          }
          one.name = one.label
          parent.children.push(one)
        }
        if (one.objId) {
          elementList[one.objId] = one
          elementIdList[one.id] = one.objId
        }
      }

      const rootList = data.filter((x) => x.parentId === '0')
      for (const root of rootList) {
        root.name = root.label
        items.push(root)
      }
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      this.elementList = elementList
      this.elementTree = items
      return items
    },
    async getAllElementId() {
      const { data: allWbsElement }: any = await this.getAllElementWbs()
      const allElementId: string[] = []
      allWbsElement.forEach((item: any) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        allElementId.push(...item.elementId)
      })
      return [...new Set(allElementId)]
    },
    async getResourceId(modelId = '') {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      debugger
      return await fetchService.get('/sp/library/searchResouceId.do', {
        branchId: modelId || useRoute().params.modelId
      })
    },
    async getWbsById(id: any) {
      const { success, data } = (await fetchService.get('/sp/backend/getWbsById.do', {
        id
      })) as any
      if (success) {
        this.wbsGroupCode = data?.wbsCode
      }
    },
    async getWbsTree() {
      const { data: wbsList } = await this.getWbsTreeByWbsId(this.wbsGroup)
      const { data: allWbsElement }: any = await this.getAllElementWbs()
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      const treeList = wbsList.map((item: any) => {
        const data = { ...item }
        for (const wbs of allWbsElement) {
          if (item.wbsCode === wbs.wbsCode) {
            data.elementId = wbs.elementId
          }
        }
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return data
      })
      this.wbsTree = treeList
      return treeList
    },
    async getAIMatch() {
      const {
        params: { id: streamId, modelId }
      } = useRoute()
      const { data: commitId } = await this.getResourceId(modelId as string)
      const { data = [] } = (await fetchService.get('/ai/smart_link/map_data/', {
        wbsId: this.wbsGroup,
        streamId,
        commitId,
        branchId: useRoute().params.modelId,
        tempId: this.templateId
      })) as any
      this.aiMatchElementWbsList = data ?? []
      return data
    },
    async getWbsLvByWbsId() {
      const { success, data } = (await fetchService.get(
        '/sp/backend/getWbsLvByWbsId.do',
        {
          wbsId: this.wbsGroup
        }
      )) as any
      if (success) {
        const result =
          data
            .filter((item: any) => item.code !== '0')
            .sort((a: string, b: string) => Number(a.code) - Number(b.code)) ?? []
        this.wbsLvList = result
        return result
      }
    },
    async getAllWbs() {
      return await fetchService.get('/sp/backend/getAllWbs.do')
    },
    async getWbsTreeByWbsId(wbsId: string) {
      return await fetchService.get('/sp/backend/getAllWbsParametersCopyByWbsId.do', {
        wbsId,
        tempId: this.templateId
      })
    },
    async getAllElementWbs() {
      const result = await fetchService.get('/sp/library/getAllElementWbs.do', {
        branchId: useRoute().params.modelId,
        tempId: this.templateId
      })
      this.wbsAllRelated = result?.data ?? []
      return result
    },
    async handleGetAllDict() {
      /* const { success, data } = (await fetchService.get(
        '/sp/library/getAllLibrary.do'
      )) as any
      if (success) {
        this.dict = data ?? []
        this.handleGetDictSelect()
      }*/
      const { success, data } = (await fetchService.get(
        '/sp/libDic/getAllLibDicDetail.do'
      )) as any
      if (success) {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        const dataMap = data.map((item: any) => {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-return
          return {
            ...item,
            label: item.name,
            value: item.value
          }
        })
        this.dictSelect = groupBy(dataMap ?? [], 'code')
      }
    },
    handleGetDictSelect() {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      Object.keys(this.dictSelectMap).forEach((key) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument,@typescript-eslint/no-unsafe-return
        const dictMap = this.dict.reduce((acc: any, cur: any) => {
          //处理英文值不全情况 取其中一个有值的
          const [enValue] = [
            ...new Set(
              this.dict
                .filter((item) => item[key] === cur[key])
                .map((item) => item[this.dictSelectMap[key]])
                .filter(Boolean)
            )
          ]
          if (acc[key]) {
            //移除空值
            const isExist = acc[key].some((item: any) => item.label === cur[key]) // 不存在当前值
            if (cur[key] && !isExist) {
              // acc[key].push({label : cur[key],value : cur[this.dictSelectMap[key]]})  //改用中文key 对中文值
              acc[key].push({
                label: cur[key],
                value: cur[key],
                valueEn: cur[this.dictSelectMap[key]] || enValue
              })
            }
          } else {
            if (cur[key]) {
              //移除空值
              acc[key] = [
                //{label : cur[key],value : cur[this.dictSelectMap[key]]}
                {
                  label: cur[key],
                  value: cur[key],
                  valueEn: cur[this.dictSelectMap[key]] || enValue
                }
              ]
            }
          }
          // eslint-disable-next-line @typescript-eslint/no-unsafe-return
          return acc
        }, {})
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        this.dictSelect = {
          ...this.dictSelect,
          ...dictMap
        }
      })
      console.log('dictSelect', this.dictSelect)
    },
    async handleDownloadFile(url: any, params: any) {
      // 创建查询字符串
      const queryString = new URLSearchParams(params).toString()
      const fullUrl = `${url}?${queryString}`

      const response = await fetch(fullUrl)
      if (!response.ok) {
        throw new Error('Network response was not ok')
      }
      // 获取文件名
      const disposition = response.headers.get('Content-Disposition')
      let filename = 'downloadedFile' // 默认文件名
      if (disposition && disposition.indexOf('attachment') !== -1) {
        const matches = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(disposition)
        if (matches != null && matches[1]) {
          filename = decodeURI(matches[1].replace(/['"]/g, '')) // 去掉引号
        }
      }

      const blob = await response.blob()
      const link = document.createElement('a')
      link.href = window.URL.createObjectURL(blob)
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }
})
