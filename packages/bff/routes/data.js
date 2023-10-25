const express = require('express')
const { Pool } = require('pg')

const router = express.Router()

const pool = new Pool({
  user: 'speckle',
  host: '10.5.56.19',
  database: 'speckle',
  password: 'speckle',
  port: 5432
})

router.get('/', async (req, res) => {
  const { resourceId } = req.query
  try {
    const activeObjectId = (
      await pool.query(
        'SELECT * FROM public.stream_activity WHERE "resourceId" = $1 LIMIT 1000',
        [resourceId]
      )
    ).rows[0].info.commit.objectId
    const objectIds = (
      await pool.query('SELECT * FROM public.objects where id = $1 LIMIT 1000;', [
        activeObjectId
      ])
    ).rows[0].data.__closure

    // const processedData = processData(result.rows) // 这里你可以进行你需要的数据处理
    res.json(objectIds)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

function processData(data) {
  // 在这里处理你的数据并返回
  return data
}

module.exports = router
