import { intersection } from 'lodash-es'
export { isNonNullable } from '@speckle/shared'

/**
 * Checks for inclusion of one array (target) into another (source)
 * @param target the array you want to check that is included in the other one
 * @param source the array you want to check INTO for inclusion of the previous one
 */
export const containsAll = (target: unknown[], source: unknown[]) =>
  target.every((v) => source.includes(v))

/**
 * Whether or not arrays are equal with the order being ignored
 */
export const arraysEqual = (arr1: unknown[], arr2: unknown[]) => {
  if (arr1.length !== arr2.length) return false
  return intersection(arr1, arr2).length === arr1.length
}

// 判断是否为移动端
export const isMobileDevice = () => {
  if (process.server) return 'unknown'

  return window.matchMedia('(pointer: coarse)').matches
}

// rem 函数
export function setRem() {
  // 设置基础根文件大小
  const baseSize = 17.5
  const clientWidth = document.documentElement.clientWidth
  // 设计稿一般都是以375的宽度
  let scale = clientWidth / (baseSize * 10)
  // 设置页面根节点字体大小（“Math.min(scale, 2)” 指最高放大比例为2，可根据实际业务需求调整）
  let enlarge = 1.5
  if (!isMobileDevice()) {
    enlarge = 1
    scale = clientWidth / 980 // 980 是PC端设计稿的宽度
  }
  document.documentElement.style.fontSize = baseSize * Math.min(scale, enlarge) + 'px'
}

// 公共排序
export const onSort = (dataKey: string, existsList: any) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return existsList
    .slice()
    .sort(function (a: { [x: string]: any }, b: { [x: string]: any }) {
      const A = a[dataKey]
      const B = b[dataKey]
      /// 检查是否为空值
      if (A === '' || B === '') {
        return A === '' ? 1 : -1
      }

      // 检查是否为 undefined
      if (A === undefined || B === undefined) {
        return A === undefined ? 1 : -1
      }

      // 检查是否为 null
      if (A === null || B === null) {
        return AbortController === null ? 1 : -1
      }

      // 检查是否为数字
      const aIsNumeric = !isNaN(parseFloat(A)) && isFinite(A)
      const bIsNumeric = !isNaN(parseFloat(B)) && isFinite(B)
      if (aIsNumeric && bIsNumeric) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        return parseFloat(A) - parseFloat(B)
      }

      // 默认情况下，按照字典顺序排序
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return A.localeCompare(B)
    })
}

//合并单元格
export const spanMethod = (
  { row, column, rowIndex, columnIndex }: any,
  fields: any,
  tableData: any
) => {
  const cellValue = row[column.property]
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  if (cellValue && fields.includes(column.property)) {
    const prevRow = tableData[rowIndex - 1]
    // eslint-disable-next-line @typescript-eslint/restrict-plus-operands
    let nextRow = tableData[rowIndex + 1]
    if (prevRow && prevRow[column.property] === cellValue) {
      return { rowspan: 0, colspan: 0 }
    } else {
      let countRowspan = 1
      while (nextRow && nextRow[column.property] === cellValue) {
        // eslint-disable-next-line @typescript-eslint/restrict-plus-operands
        nextRow = tableData[++countRowspan + rowIndex]
      }
      if (countRowspan > 1) {
        return { rowspan: countRowspan, colspan: 1 }
      }
    }
  }
}
