import pack from 'bin-pack-with-constraints'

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
        x: item.x - 0.5,
        y: item.y - 0.5
      }
    }
  })
  return resultItems
}
