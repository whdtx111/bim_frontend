import DataDisplay from '#vjmap/views/Dialog/dataDisplay.vue'
import { dialog } from '#vjmap/lib/dialog'
import { Map } from 'vjmap'

export const showDataDisplayDlg = async (map: Map) => {
  await dialog({
    is: DataDisplay,
    props: {
      map
    },
    showBtn: false
  })
}

export const getShowRandomData = async (map: Map) => {}
