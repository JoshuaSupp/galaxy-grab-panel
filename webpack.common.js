const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const CopyPlugin = require("copy-webpack-plugin");
const { type } = require("os");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const Dotenv = require('dotenv-webpack');

module.exports = {
  target: "web",
  entry: {
    index: "./src/index.ts",
  },
  output: {
    // [name].[contenthash].js
    filename: "[name].[contenthash].js",
    path: path.resolve(__dirname, "build"),
    assetModuleFilename: "assets/[name]/[name][ext]",
    clean: true,
  },
  devServer: {
    contentBase: "../dist",
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: "ts-loader",
        exclude: /node_modules/,
      },
      {
        test: /\.css$/i,
        use: [MiniCssExtractPlugin.loader, "css-loader"],
      },
      {
        test: /\.(png|svg|jpg|jpeg|gif)$/i,
        type: "asset/resource",
      },

      {
        test: /\.(woff|woff2|eot|ttf|otf)$/i,
        type: "asset/resource",
      },
      
      // {
      //   test: /\.worker\.js$/, 
      //   use: { loader: 'worker-loader' },
      //   type: 'javascript/auto'
      // },
    ],
  },
  resolve: {
    extensions: [".tsx", ".ts", ".js"],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: "public/index.html",
    }),
    new CopyPlugin({
      patterns: [{ from: "src/assets", to: "assets" }],
    }),

    new MiniCssExtractPlugin({
      filename: "[name].[contenthash].css",
    }),
     new Dotenv({
    path: './.env', 
    safe: false, 
  }),
  ],
  optimization: {
    runtimeChunk: 'single',
    splitChunks: {
      chunks: 'all',
      maxInitialRequests: Infinity,
      minSize: 0,
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,

          name(module) {
            // get the name. E.g. node_modules/packageName/not/this/part.js
            // or node_modules/packageName
            if (!module.context) {
              return 'npm.unknown';
            }
            const match = module.context.match(/[\\/]node_modules[\\/](.*?)([\\/]|$)/);
            if (!match) {
              return 'npm.unknown';
            }
            const packageName = match[1];

            // npm package names are URL-safe, but some servers don't like @ symbols
            return `npm.${packageName.replace('@', '')}`;
          },
        },
      },
    },
  }
};
