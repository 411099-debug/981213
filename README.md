# 981213

這是一個無框架的翻頁單字卡範例，包含 API 後端與管理頁面。

## 啟動方式

1. 進入專案目錄：
```bash
cd /workspaces/981213
```
2. 使用 Python 執行後端伺服器：
```bash
python3 server.py
```
3. 開啟瀏覽器：
- 主要頁面： http://127.0.0.1:8000/
- 管理頁面： http://127.0.0.1:8000/admin.html

## API 端點

- `GET /api/cards`：取得所有單字卡
- `GET /api/cards/{id}`：取得特定單字卡
- `POST /api/cards`：新增單字卡
- `PUT /api/cards/{id}`：更新單字卡
- `DELETE /api/cards/{id}`：刪除單字卡
