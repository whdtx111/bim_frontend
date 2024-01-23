module.exports = {
  apps: [
    {
      name: 'sp_front_2',
      script: 'yarn',
      args: 'preview',
      watch: false,
      env: {
        NODE_ENV: 'development'
      }
    }
  ]
}
