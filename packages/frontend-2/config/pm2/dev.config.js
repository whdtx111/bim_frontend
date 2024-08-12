module.exports = {
  apps: [
    {
      name: 'front_dev',
      script: 'yarn',
      args: 'start:dev',
      watch: false,
      out_file: './logs/out.log', // 标准输出日志文件
      error_file: './logs/error.log', // 标准错误日志文件
      merge_logs: false
    }
  ]
}
