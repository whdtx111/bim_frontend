const fs = require('fs')
const binPack = require('bin-pack') // 请确保使用了正确的库
const filePath = 'batchObjetcts.js' // 文件路径

fs.readFile(filePath, 'utf8', (err, data) => {
  if (err) {
    console.error(err)
    return
  }

  const items = JSON.parse(data)
  let rectangles = items.map(item => ({
    width: parseInt(item.size.x) + 1,
    height: parseInt(item.size.y) + 1,
    item,
  }))

  const { items: packedItems } = binPack(rectangles)

  const result = packedItems.map(packedItem => ({
    x: packedItem.x,
    y: packedItem.y,
    width: packedItem.width,
    height: packedItem.height,
  }))

  // 保存结果为JSON
  fs.writeFile('packedResult.js', JSON.stringify(result), 'utf8', err => {
    if (err) {
      console.error(err)
      return
    }
    console.log('Packed items saved to packedResult.js')
  })
})
