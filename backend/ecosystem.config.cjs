module.exports = {
  apps: [
    {
      name: 'taskflow-api',
      script: 'src/index.js',
      instances: 1,
      env_production: {
        NODE_ENV: 'production'
      }
    }
  ]
};
