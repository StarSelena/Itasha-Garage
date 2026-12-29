# Giulia 三维预览

[在线预览](https://starselena.github.io/Itasha-Garage/giulia/) 支持三款涂装和九个机位。[Giulia 工程包](https://github.com/StarSelena/Itasha-Garage/releases/download/v1.0.0/Giulia-Kimi.zip) 收录两款定稿的 Blender 工程、高清渲染和可离线打开的 Kimi_3D.html。

`viewer.js` 在着色器中按车身坐标叠加两侧的拉花、角色、月蚀和签名。`docs/giulia/giulia.bin` 保留从离线版导出的 gzip 压缩 GLB。网页使用体积更小的 `tour.bin`，用 Draco 压缩网格，省去实时渲染中未使用的 UV。`ink0.webp` 到 `ink7.webp` 按页面内 `kimi-config` 的顺序排列。

如需修改预览脚本，在仓库根目录用 Node.js 安装本次打包用的版本并运行

```sh
npm install --no-save --package-lock=false three@0.174.0 esbuild@0.25.0
npx esbuild sources/giulia/viewer.js --bundle --minify --legal-comments=inline --format=iife --target=es2020 --outfile=docs/giulia/viewer.min.js
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

打开 [本地车库](http://127.0.0.1:8000/) 并点击「转动 3D 车模」。浏览器需支持 WebGL 2 和 DecompressionStream。网页用实时灯光，展示图用 Blender 棚光，两者反射略有不同。

若要从车身源文件重建网页预览模型，安装上述依赖后运行

```sh
node sources/giulia/pack.cjs docs/giulia/giulia.bin docs/giulia/tour.bin
```

`docs/giulia/draco/` 中的 Google Draco 解码文件随 Three.js 0.174.0 分发，沿用 [Apache 2.0 许可](../../notices/Draco-Apache-2.0.txt)。
