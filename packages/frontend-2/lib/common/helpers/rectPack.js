import pack from 'bin-pack-with-constraints'
import fs from 'fs'

export function rectpack(items) {
  items.forEach((item) => {
    const width = item.size.x + 1
    const height = item.size.y + 1
    item.width = width
    item.height = height
  })
  const { items: packedItems } = pack(items)
  const resultItems = packedItems.map((item) => {
    return {
      ...item,
      target: {
        x: item.x - 0.5 + item.width / 2,
        y: item.y - 0.5 + item.height / 2
      }
    }
  })
  const output = packedItems.map((item) => {
    return {
      width: item.width - 1,
      height: item.height - 1,
      x: item.x - 0.5 + item.width / 2,
      y: item.y - 0.5 + item.height / 2
    }
  })
  // console.log(JSON.stringify(output))
  return resultItems
}
