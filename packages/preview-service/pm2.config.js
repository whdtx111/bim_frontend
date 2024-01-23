module.exports = {
  apps: [
    {
      name: 'sp_preview',
      script: 'yarn',
      watch: false,
      args: 'dev',
      env: {
        NODE_ENV: 'development'
      }
    }
  ]
}
