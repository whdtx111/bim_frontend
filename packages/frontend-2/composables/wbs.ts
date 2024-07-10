export const useWbsContext = () => useState<any>('wbsContext', () => ({
    menu: [],
    wbsId: null,
    wbsCol: [],
    wbsBind: false,
    wbsCode: '',
    wbsIndex: null,
    nodeId: '',
    wbsTree: [],
    partIsLeaf: false
}))