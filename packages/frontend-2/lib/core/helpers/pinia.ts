import { defineStore } from 'pinia'
import { FetchService } from '~/lib/server/fetch/service'
import { componentTree } from '~~/lib/auth/services/template'
import { TreeNode } from '~/lib/common/helpers/sceneExplorer'

const fetchService = new FetchService()

export const useAppStore = defineStore('SMART_LINKS', {
  state: () => {
    return {
      templateTree : [],
      templateTreeList : [],
      templateSelect: {},
      templateId: '',
      wbsSelect: {},
      wbsCode: '',
      wbsGroup : '',
      wbsGroupCode : '',
      elementTree : [],
      wbsTree : [],
      projectInfo : {},
      modelInfo : {},
      dict : [],
      dictSelect : {},
    }
  },
  getters: {
    projectId(){
      const route = useRoute()
      return (route.params.id || '') as string
    },
    modelId(){
      const route = useRoute()
      return (route.params.modelId || '') as string
    },
  },
  actions: {
    async getElementTree(){
      //TODO: 这里可能有取出几个resourceID的情况, 之后考虑
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const {data : resourceId} = await this.getResourceId()
      const elementId = await this.getAllElementId()
      const params = {
        resourceId,
        streamId: this.projectId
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
        one.resourceId = resourceId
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
      this.elementTree = items
      return items
    },
    async getAllElementId(){
      const {data : allWbsElement} : any = await this.getAllElementWbs()
      const allElementId: string[] = []
      allWbsElement.forEach((item: any) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        allElementId.push(...item.elementId)
      })
      return [...new Set(allElementId)]
    },
    async getResourceId() {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return await fetchService.get('/sp/library/searchResouceId.do', {
        branchId: this.modelId
      })
    },
    async getWbsById(id : any) {
      const {success,data} =  await fetchService.get('/sp/backend/getWbsById.do', {
        id
      }) as any
      if(success) {
        this.wbsGroupCode = data?.wbsCode
      }
    },
    async getWbsTree()  {
      const {data : wbsList} = await this.getWbsTreeByWbsId(this.wbsGroup)
      const {data : allWbsElement} : any = await this.getAllElementWbs()
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return wbsList.map((item: any) => {
        const data = { ...item }
        for (const wbs of allWbsElement) {
          if (item.wbsCode === wbs.wbsCode) {
            data.elementId = wbs.elementId
          }
        }
        this.wbsTree = data
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return data
      })
    },
    async getAllElementWbsHandle(){

    },
    async getAllWbs() {
      return await fetchService.get('/sp/backend/getAllWbs.do')
    },
    async getWbsTreeByWbsId(wbsId : string) {
      return await fetchService.get('/sp/backend/getAllWbsParametersByWbsId.do',{wbsId})
    },
    async getAllElementWbs(){
     return await fetchService.get('/sp/library/getAllElementWbs.do', {
        branchId: this.modelId,
        tempId: this.templateId
      })
    },
    async handleGetAllDict(){
      const {success, data} = await fetchService.get('/sp/library/getAllLibrary.do') as any
      if(success){
        this.dict = data ?? []
        this.handleGetDictSelect()
      }
    },
    handleGetDictSelect(){
      const selectDictMap : any = {
        units: 'units',
        dataType: 'dataType',
        type: 'type',
        parameterType: 'parameterType',
        lod: 'lod',
        parameters: 'parameters',
        revitParameters: 'revitParameters',
        category: 'category',
        tag : 'tag'
      }
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      Object.keys(selectDictMap).forEach(key => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument,@typescript-eslint/no-unsafe-return
        const targetList = [...new Set(this.dict?.map((item: any) => item[selectDictMap[key]]))]
        const selectOption = targetList.map((item: any) => {
          return {
            value: item,
            label: item
          }
        })
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        this.dictSelect[key] = selectOption
      })
    },
  }
})
