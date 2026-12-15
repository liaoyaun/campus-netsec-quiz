# 后端留存版（Flask + SQLite）

本目录是「净网小卫士」平台的后端实现留存，与仓库根目录的线上静态演示版对应。

## 接口

- `GET /api/questions`：返回题库（不含正确答案）
- `POST /api/check`：提交答卷，请求体 `{"answers": [选项索引, ...]}`，返回得分与逐题解析
- `POST /api/pwd-check`：密码强度校验，请求体 `{"password": "..."}`

## 本地运行

```bash
pip install -r requirements.txt
python app.py
```

启动后访问 `http://127.0.0.1:5000`，首次运行会自动创建 `netsec.db`。

> 线上演示使用仓库根目录的纯静态页面（HTML/CSS/JS + 内置题库），可直接部署到静态托管；本后端目录用于留存服务端实现，不参与静态页面部署。
