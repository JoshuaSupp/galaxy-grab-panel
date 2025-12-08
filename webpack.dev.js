const { merge } = require("webpack-merge");
const common = require("./webpack.common");

module.exports = merge(common, {
  mode: "development",
//   devtool: "none",
  devServer: {
    contentBase: "./dist",
    port: 3008,
    disableHostCheck: true, // Disable host checking for external access (webpack-dev-server v3)
    host: '0.0.0.0', // Allow external connections
    public: 'localhost:3008', // Public URL for the dev server
  },
});
