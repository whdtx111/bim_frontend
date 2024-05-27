export const useCollapseContext = () => useState('collapseContext', () => ({
    model: true,
    drawing: true,
    document: true,
    $reset(){
        
    }
}))