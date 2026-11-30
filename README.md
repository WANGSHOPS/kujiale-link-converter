# 酷家乐效果图链接转源文件

这是一个完全离线运行的单页小工具。输入酷家乐效果图或 3D 全景链接后，它会提取方案 ID，并生成对应的酷家乐源方案链接。

## 使用方法

电脑端可双击 `打开小程序.cmd`，或直接打开在线网址。手机端打开同一网址后，可通过浏览器菜单添加到主屏幕。

示例：

```text
输入：
https://pano.kujiale.com/cloud/design/3FO37T2Y45MO/show?friendid=3FO4FRTYN4PF&fromqrcode=true

输出：
https://www.kujiale.com/pcenter/design/3FO37T2Y45MO/list
```

支持一次粘贴多条链接，快捷键 `Ctrl + Enter` 可执行转换。

## 转换规则

酷家乐效果图和源方案共用方案 ID。工具识别路径中的：

```text
cloud/design/{方案ID}/show
```

然后生成：

```text
https://www.kujiale.com/pcenter/design/{方案ID}/list
```

## 数据与权限

- 所有转换都在浏览器本地完成。
- 不会上传链接或方案数据。
- 不会绕过酷家乐的登录、分享或复制权限。
- 最近转换记录保存在当前浏览器的本地存储中，可随时清除。
- 发布到 GitHub Pages 后，电脑和手机均可通过 HTTPS 访问，并可离线使用主要转换功能。
