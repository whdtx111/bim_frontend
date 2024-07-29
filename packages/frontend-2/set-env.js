const { execSync } = require('child_process')
const dotenv = require('dotenv')
const fs = require('fs')
const path = require('path')

const env = process.argv[2] || 'development'

// 加载特定的 .env 文件
const envPath = path.resolve(process.cwd(), `.env.${env}`)
if (fs.existsSync(envPath)) {
  dotenv.config({ path: ['.env', envPath], override: true })
} else {
  dotenv.config()
}

// 获取要执行的命令
const command = process.argv.slice(3).join(' ')

// 执行命令
execSync(command, { stdio: 'inherit' })
