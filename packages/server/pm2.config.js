module.exports = {
  apps: [
    {
      name: 'sp_server',
      script: 'yarn',
      watch: false,
      args: 'dev',
      env: {
        NODE_ENV: 'development'
      }
    }
  ]
}
