module.exports = {
  apps: [
    {
      name: 'front_prod',
      script: 'yarn',
      args: 'start:prod',
      watch: false,
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      merge_logs: false,
      cron_restart: '0 3 * * *', // 每天凌晨 2 点重启
      autorestart: true // 确保在崩溃时自动重启
    }
  ]
}
