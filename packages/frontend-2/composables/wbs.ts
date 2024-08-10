export const useWbsContext = () => useState<any>('wbsContext', () => ({
    menu: [],
    wbsId: null,
    wbsCol: [],
    wbsBind: false,
    wbsCode: '',
    wbsName: 'file',
    wbsIndex: null,
    nodeId: '',
    wbsTree: [],
    wbsTreeCurrent : {},
    partIsLeaf: false
}))
