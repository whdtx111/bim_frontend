export const useCollapseContext = () => useState('collapseContext', () => ({
    model: false,
    drawing: false,
    document: false
}))