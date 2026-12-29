# Giulia 三维预览

`viewer.js` 加载车身并在着色器中叠加两侧的拉花、角色、月蚀和签名。原始模型及两款定稿贴图收录在 [Giulia 工程包](https://github.com/StarSelena/Itasha-Garage/releases/download/v1.0.0/Giulia-Kimi.zip) 里。网页用的 `giulia.bin` 是 gzip 压缩的 GLB，`ink0.webp` 到 `ink7.webp` 按页面内 `kimi-config` 的顺序排列。

如需修改预览脚本，在仓库根目录用 Node.js 安装本次打包用的版本并运行

```sh
npm install --no-save --package-lock=false three@0.174.0 esbuild@0.25.0
npx esbuild sources/giulia/viewer.js --bundle --minify --legal-comments=inline --format=iife --target=es2020 --outfile=docs/giulia/viewer.min.js
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

打开 [本地车库](http://127.0.0.1:8000/) 并点击「转动 3D 车模」。浏览器需支持 WebGL 2 和 DecompressionStream。网页用实时灯光，展示图用 Blender 棚光，两者反射略有不同。
