module.exports = {
  apps: [
    {
      name: 'front_dev',
      script: 'yarn',
      args: 'start:dev',
      watch: false
    },
    {
      name: 'front_prod',
      script: 'yarn',
      args: 'start',
      watch: false
    }
  ]
}
