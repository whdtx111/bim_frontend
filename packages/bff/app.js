const express = require('express')
const dataRoutes = require('./routes/data')

const app = express()
const PORT = 3000

// 中间件
app.use(express.json())

// 路由
app.use('/data', dataRoutes)

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`)
})
