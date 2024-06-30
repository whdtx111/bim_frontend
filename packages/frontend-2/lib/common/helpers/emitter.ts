import type { Emitter } from 'mitt'
import mitt from 'mitt'
export const emit: Emitter<any> = mitt()

export enum MessageType {
  REFRESH_3DView = 'REFRESH_3DView',
  REFRESH_VJ = 'REFRESH_VJ',
  REFRESH_ONLY_OFFICE = 'REFRESH_ONLY_OFFICE',
  REFRESH_CATEGORY_TREE = 'REFRESH_CATEGORY_TREE',
  REFRESH_TEMPLATE_TREE = 'REFRESH_TEMPLATE_TREE',
  SHOW_TEMPLATE_DIALOG = 'SHOW_TEMPLATE_DIALOG',
  REFRESH_ATTR = 'REFRESH_ATTR'
}
