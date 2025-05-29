export const useTextInputGlobalFocus = () =>
  useState<boolean>('text-input-focus', () => false)

export const useTourStageState = () =>
  useState('global-ui-element-state', () => ({
    showNavbar: true,
    showViewerControls: false,
    showTour: false,
    isShowTable: false,
    isStructure: true,
    isReview: false,
    isMobileDevice: false,
    isShowDWG: false,
    isCollision: false,
    isShowModelExcelTable: false
  }))
