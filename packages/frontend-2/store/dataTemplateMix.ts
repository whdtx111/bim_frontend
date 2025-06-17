import { FetchService } from '~/lib/server/fetch/service'

// @ts-ignore
export const useDataTemplateMixStore: any = defineStore('dataTemplateMix', {
  state: () => {
    return {
      templateTree : {
        data : [
          {
            name : 'MES系统对接数据表',
            type : '',
            modifyUser : '汪洋',
            version : 'V1',
            id : '1',
            children : [
              {
                name : 'P01_项目需求设计信息',
                id : '1-1',
                type : '1',
                modifyUser : '汪洋',
                version : 'V1',
              },
              {
                name : 'P02_项目需求设计信息',
                id : '1-2',
                type : '2',
                modifyUser : '汪洋',
                version : 'V2',
              },
              {
                name : 'P03_生产工序记录-工序信息',
                id : '1-3',
                type : '3',
                modifyUser : '汪洋',
                version : 'V3',
              },
              {
                name : 'P05_生产数据-浇筑明细表',
                id : '1-4',
              },
            ]
          },
          {
            name : '工程BOM清单',
            id : '2',
            children : [
              {
                name : 'VL1-M-C 生产制造BOM表',
                id : '2-1'
              },
              {
                name : 'VL1-M-C 现场安装物料表',
                id : '2-2'
              }
            ]
          }
        ],
        dataList : [],
        props : {
          label : 'name',
          value : 'id'
        },
        currentNode : {},
      }
    }
  },
  action :  {

  }
})
