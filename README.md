# 平安夜来信

静态生日贺卡。网页发布后，访问者可以看到生日日期和像素肖像，并可下载图片和音乐。

在仓库 Settings → Pages 中选择 GitHub Actions 作为发布源。首次可在 Actions 中手动运行 Publish birthday card。之后推送到 main 会自动发布 dist 目录，并逐个核对线上文件。网址见 Actions 的 github-pages 环境。

修改文字和互动请编辑 dist/index.html。替换同名的 cover.png、card.png、town.png 或 bells.mp3 可更新封面、内页、背景或音乐。保留文件名大小写及相对路径。可用 python -m http.server 8000 在仓库目录启动预览，访问 http://localhost:8000/dist/ 。
