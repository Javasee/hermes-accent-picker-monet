# Accent Picker · 莫奈

给 Hermes Desktop 换主题色。可以吸取屏幕上的一个像素，也可以拖入一张图片，从整张图里选出最多五种颜色。基于 Nous Research 的 [Accent Picker 1.1.1](https://github.com/NousResearch/hermes-official-plugins/tree/29d4315d151fed9cd4c8c4e196f3dc5007ad4167/accent-picker) 改造，独立安装，无需改动原版。

![取色面板与当前主题对比度调整](docs/monet.png)

## 安装

1. 在 Hermes Desktop 的插件设置里打开**桌面插件目录**（`desktop-plugins`）。安装过官方 Accent Picker 的话，先记下自己选的色号，关闭原版开关即可，不用卸载。
2. 新建 `accent-picker-monet` 文件夹。下载 [`desktop/plugin.js`](desktop/plugin.js)，放成 `desktop-plugins/accent-picker-monet/plugin.js`。不要覆盖 `accent-picker` 文件夹，也不用把整个源码目录复制进去。
3. 等几秒，点状态栏里的色号。没出现时用命令面板运行 **Reload desktop plugins**，确认「Accent Picker · 莫奈」已启用。第一次使用可把之前的色号粘到输入框。

两个插件都能改同一个主题色，请只开一个。莫奈版有自己的存储空间和命令 ID；原版更新不会替换这份独立文件。

## 使用

- **图片取色**：选一张图片，或把图片文件拖进面板。首选色自动生效，点下方色块换色。候选色只保留到面板关闭，选定的主题色会记住。
- **屏幕取色**：点一下按钮，再点目标像素。按 Esc 取消。依赖系统和桌面运行环境提供 `EyeDropper`，不支持时仍可使用图片取色、HEX 输入和 OKLCH 调色。
- **重置**：清空保存的颜色，恢复当前主题默认值。若 Hermes 为满足对比度调整显示色，面板底部会列出选择色与显示色的差别。

图片只在本地解码，不上传，不保存图片副本。取色时把长边缩放至 128 像素，只取完全不透明的像素；用 [Material Color Utilities](https://github.com/material-foundation/material-color-utilities) 的 Celebi 量化为最多 128 种颜色，再用 Score 挑选。纯灰、透明或无法解码的图片不会覆盖现有主题色。

## 从源码构建

使用 Node.js 22.13+ 和 npm。在仓库根目录运行：

```sh
npm ci --ignore-scripts
npm run build
npm test
```

构建结果在 `desktop/plugin.js`。最终用户安装时不需要 Node.js。测试覆盖颜色提取、插件身份、首次继承当前颜色、恢复与重置、退出前写入。桌面端在 Windows 11、Hermes Agent 1.0.4 上验证。

## 来源与许可

从官方插件合集单独提取 `accent-picker` 目录的提交历史。保留上游 MIT 许可和署名；本版新增屏幕取色、图片导入和拖放、莫奈候选色、独立存储与测试。非官方版本。

- [MIT · Nous Research](LICENSE)
- [Apache-2.0 · Material Color Utilities](MATERIAL-LICENSE)（已打包，未修改其算法源码）
