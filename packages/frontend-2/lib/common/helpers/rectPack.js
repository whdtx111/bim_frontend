import pack from 'bin-pack-with-constraints'
const ITEM_PADDING = 1
const GROUP_PADDING = 10

export function rectpack(items) {
  items.forEach((item) => {
    const width = item.size.x + ITEM_PADDING
    const height = item.size.y + ITEM_PADDING
    item.width = width
    item.height = height
  })
  const { items: packedItems } = pack(items)
  const resultItems = packedItems.map((item) => {
    return {
      ...item,
      target: {
        x: item.x - ITEM_PADDING / 2 + (item.width - ITEM_PADDING) / 2,
        y: item.y - ITEM_PADDING / 2 + (item.height - ITEM_PADDING) / 2
      }
    }
  })

  return resultItems
}
//
export function categoryPack(items) {
  // 1. 按 category 分类
  const categories = items.reduce((acc, item) => {
    acc[item.category] = acc[item.category] || []
    acc[item.category].push(
      Object.assign(item, {
        width: item.size.x + ITEM_PADDING,
        height: item.size.y + ITEM_PADDING
      })
    )
    return acc
  }, {})

  // 2. 对每个类别进行装箱
  const packedCategories = Object.entries(categories).map(([category, rects]) => {
    const { items: packedItems, width, height } = pack(rects)
    return { category, packedItems, width, height }
  })

  // 3. 使用得到的大矩形进行第二次装箱
  const {
    items: packedBigRects,
    width,
    height
  } = pack(
    packedCategories.map(({ width, height, category, packedItems }) => ({
      width: width + GROUP_PADDING,
      height: height + GROUP_PADDING,
      category,
      packedItems
    }))
  )
  const greatFrame = { width, height }

  // 4. 计算最终坐标
  const finalItems = []
  const logout = []
  for (const packedBigRect of packedBigRects) {
    let { x: bigRectX, y: bigRectY } = packedBigRect
    bigRectX = bigRectX + GROUP_PADDING / 2
    bigRectY = bigRectY + GROUP_PADDING / 2
    for (const packedItem of packedBigRect.item.packedItems) {
      const { x, y, width, height } = packedItem
      finalItems.push({
        ...packedItem,
        target: {
          x: x + ITEM_PADDING / 2 + bigRectX + (width - ITEM_PADDING) / 2,
          y: y + ITEM_PADDING / 2 + bigRectY + (height - ITEM_PADDING) / 2
        }
      })
      logout.push({
        width: width - ITEM_PADDING,
        height: height - ITEM_PADDING,
        target: {
          x: x + ITEM_PADDING / 2 + bigRectX,
          y: y + ITEM_PADDING / 2 + bigRectY
        }
      })
    }
  }
  // console.log(JSON.stringify(logout))
  // 5. 输出外框的数据
  const outerFrame = packedBigRects.map(({ x, y, width, height, item }) => ({
    category: item.category,
    x: x + GROUP_PADDING / 2 + (width - GROUP_PADDING) / 2,
    y: y + GROUP_PADDING / 2 + (height - GROUP_PADDING) / 2,
    width: width - GROUP_PADDING,
    height: height - GROUP_PADDING
  }))

  //位置调试用
  const printFrame = packedBigRects.map(({ x, y, width, height, item }) => ({
    category: item.category,
    target: {
      x: x + GROUP_PADDING / 2,
      y: y + GROUP_PADDING / 2
    },
    width: width - GROUP_PADDING,
    height: height - GROUP_PADDING
  }))
  printFrame.push({
    category: 'greatFrame',
    target: {
      x: 0,
      y: 0
    },
    width: greatFrame.width,
    height: greatFrame.height
  })
  // console.log(JSON.stringify(printFrame))

  return { items: finalItems, frames: outerFrame, greatFrame }
}
