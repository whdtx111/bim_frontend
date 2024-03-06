import binPack from 'bin-pack'

export function pack(items) {
  items.forEach((item) => {
    const width = item.size.x
    const height = item.size.y
    item.width = width
    item.height = height
  })
  const { items: packedItems } = binPack(items)
  const resultItems = packedItems.map((item) => {
    return {
      ...item,
      target: {
        x: item.x,
        y: item.y
      }
    }
  })
  return resultItems
}
