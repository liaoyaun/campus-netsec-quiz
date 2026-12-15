# 净网小卫士 · 校园网络安全科普自测平台

上海东海职业技术学院第三届网络文化节「数智新技艺」赛道参赛作品（自主研发应用）。

面向在校同学，提供网络安全知识科普、在线自测答题与密码强度检测，帮助同学识别钓鱼链接、弱密码、公共 Wi-Fi 风险、个人信息泄露和常见校园诈骗。

## 作者信息

- 作者：张瀚卿（信安12601，学号 271260111）
- 指导教师：阿迪力·吐尔孙尼牙则
- 院系：信息工程学院
- GitHub 账号：[liaoyaun](https://github.com/liaoyaun)（本仓库由作者本人账号创建并维护）

## 在线演示

- 入口链接：https://liaoyaun.github.io/campus-netsec-quiz/
- 测试方式：页面免登录，打开链接即可浏览科普、作答自测并使用密码检测，无需测试账号。

## 目录结构

```
├── index.html          # 页面入口
├── css/style.css       # 页面样式
├── js/questions.js     # 科普卡片与题库
├── js/app.js           # 答题判分与密码检测逻辑
└── backend/            # Flask + SQLite 后端实现留存（见 backend/README.md）
```

## 技术说明

- 线上演示版为纯静态实现：HTML5 + CSS3 + 原生 JavaScript，题库内置在前端，可直接部署到静态托管（GitHub Pages）。
- `backend/` 目录保留 Flask + SQLite 后端版本，提供题库读取、答卷判分和密码校验接口，作为服务端实现留存。

## 本地运行

直接用浏览器打开 `index.html` 即可使用静态版；如需运行后端，进入 `backend/` 目录按其中 README 操作。
