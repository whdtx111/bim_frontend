export const useWbsContext = () => useState<any>('wbsContext', () => ({
    menu: [],
    wbsId: null,
    wbsCol: [],
    wbsBind: false,
    wbsCode: '',
    wbsTree: []
}))