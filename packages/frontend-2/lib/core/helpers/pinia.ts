import { defineStore } from 'pinia'
export const useAppStore = defineStore('SMART_LINKS', {
  state: () => {
    return {
      templateSelect: {},
      templateId: '',
      wbsSelect: {},
      wbsCode: ''
    }
  },
  getters: {},
  actions: {}
})
