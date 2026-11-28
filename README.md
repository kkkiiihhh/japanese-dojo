# 假名道场

日语假名入门网站，练习记录保存在当前浏览器中。清除浏览器数据或更换设备后记录不会同步。

## 本地运行

安装 Node.js 20 或以上，然后在项目目录运行 `npm install` 和 `npm run dev`，按终端提示打开网址。运行 `npm run build` 构建网站。

## 发布到 GitHub Pages

1. 将代码推送到 GitHub 仓库的 `main` 分支。
2. 在仓库点击 **Settings → Pages**，在 **Build and deployment** 的 **Source** 选择 **GitHub Actions**。
3. 点击仓库顶部 **Actions**，等待“部署到 GitHub Pages”完成。若提示启用 Actions，按提示启用。
4. 回到 **Settings → Pages** 查看网站地址。以后推送到 `main` 会自动更新。

发音使用设备上的浏览器日语语音；若没有安装日语语音，可能无声或发音不准。
