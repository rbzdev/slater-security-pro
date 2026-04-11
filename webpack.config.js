// webpack.config.js
const { VConsolePlugin } = require('vconsole-webpack-plugin'); // Note: some packages might have different export names

module.exports = {
  // ... other webpack configurations
  plugins: [
    // ... other plugins
    new VConsolePlugin({
      enable: process.env.NODE_ENV === 'development' // Enable only in development mode
    }),
  ],
};
