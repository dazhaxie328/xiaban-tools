# 下班工具箱

仿 Jellykit 的中文版免费工具站：全中文、无需注册、文件不上传、无水印无次数限制。
全部处理在浏览器本地完成（PDF / 图片 / 文本 / 数据共 24 个工具），零构建纯静态站。

## 本地预览

```bash
cd ~/workspace/chinese-toolbox
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000
```

注意：第三方库（pdf-lib、pdf.js、SheetJS、QRCode、JSZip）走 CDN，本地预览需要联网；
断网时文本类工具（JSON、Base64 等）仍可用，PDF / Excel 类会提示库未加载。

## 部署到 Surge

```bash
npm install -g surge   # 只需一次
surge ~/workspace/chinese-toolbox your-name.surge.sh
```

部署到 Cloudflare Pages：把本目录作为静态站上传（无构建命令，输出目录就是本目录）即可。

## 目录结构

- `index.html`：页面骨架，引入 CDN 库和下面 4 个脚本
- `style.css`：全部样式（浅色简洁风，手机端适配）
- `app.js`：工具注册表 `TOOLS`、首页渲染、全局搜索（Ctrl/⌘+K）、拖拽文件推荐工具、hash 路由（`#/工具id`）
- `pdf-tools.js`：6 个 PDF 工具（pdf-lib + pdf.js + JSZip）
- `image-tools.js`：7 个图片工具（Canvas + QRCode）
- `text-data-tools.js`：文本开发 6 个 + 数据与生活 5 个（SheetJS）

## 后续扩工具的方法

1. 在 `app.js` 的 `TOOLS` 数组加一条：`{id, cat, name, desc, kw}`，首页和搜索会自动出现。
2. 在对应分类的脚本里加 `RENDERERS['你的id'] = body => { body.innerHTML = ...; }`，
   渲染表单并绑定按钮即可，路由不用改。
3. 铁律：新工具也必须本地处理，不许把用户文件发到任何服务器；
   需要新第三方库时在 `index.html` 里加 CDN，并做库未加载时的提示。

## 已知边界

- PDF 压缩是本地结构重写（对象流），对扫描版 PDF 效果有限，页面上已如实说明。
- 证件照换底色只适合纯色背景照片，复杂背景效果不好，页面上已如实说明。
- PDF 水印用 Canvas 把文字画成透明图再贴入，所以支持中文。
- 个税是累计预扣法估算，假设全年收入稳定，仅供参考。
