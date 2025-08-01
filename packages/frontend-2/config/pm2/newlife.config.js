module.exports = {
  apps: [
    {
      name: 'front_newlife',
      script: 'yarn',
      args: 'start:newlife',
      watch: false,
      out_file: './logs/out.log', // 标准输出日志文件
      error_file: './logs/error.log', // 标准错误日志文件
      merge_logs: false,
      cron_restart: '0 3 * * *', // 每天凌晨 2 点重启
      autorestart: true // 确保在崩溃时自动重启
    }
  ]
}
