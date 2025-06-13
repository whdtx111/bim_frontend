import dayjs from 'dayjs'
import localeData from 'dayjs/plugin/localeData'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import advancedFormat from 'dayjs/plugin/advancedFormat'

dayjs.extend(localeData)
dayjs.extend(customParseFormat)
dayjs.extend(advancedFormat)

export default dayjs
