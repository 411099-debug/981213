# Google 試算表與 Google Apps Script 整合說明

此文件說明如何把「候選單字」資料全部放在 Google 試算表中，並讓前端卡片頁面從試算表讀取資料，管理頁面新增/編輯/刪除單字時，透過後端 Google Apps Script 直接寫入試算表。

---

## 1. 建立 Google 試算表資料結構

1. 登入 Google 帳號，開啟 Google 試算表。
2. 建立一個新的試算表，命名例如 `Vocabulary Cards`。
3. 在第一個工作表（通常是 `Sheet1`）的第一列，依序建立欄位名稱：
   - `id`（數字，自動遞增）
   - `word`（英文單字）
   - `pos`（詞性）
   - `meaning`（中文翻譯）
   - `example`（例句）
   - `root`（字根分析）
4. 從第二列開始填入測試資料。例如：
   - `1`, `apple`, `n.`, `蘋果`, `This apple is sweet.`, `無`
   - `2`, `study`, `v.`, `學習`, `I study English every day.`, `study＝學習`
5. 確認工作表名稱，例如 `Sheet1`。如果你改名，後面 Apps Script 也要同步改成對應名稱。

---

## 2. 建立 Google Apps Script 專案

1. 在 Google 試算表中，點選 `擴充功能` -> `Apps Script`。
2. 會開啟一個新的 Apps Script 專案。
3. 刪除預設的 `Code.gs` 內容，改貼以下程式碼：

```javascript
const SPREADSHEET_ID = '<<<在這裡貼上你的試算表 ID>>>'
const SHEET_NAME = 'Sheet1'

function getSheet() {
  return SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
}

function serializeRow(row) {
  return {
    id: Number(row[0]),
    word: row[1] || '',
    pos: row[2] || '',
    meaning: row[3] || '',
    example: row[4] || '',
    root: row[5] || ''
  };
}

function getAllCards() {
  const sheet = getSheet();
  const rows = sheet.getDataRange().getValues();
  const data = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row[0]) continue;
    data.push(serializeRow(row));
  }
  return data;
}

function findCardById(id) {
  const cards = getAllCards();
  return cards.find(card => card.id === id) || null;
}

function createCard(card) {
  const sheet = getSheet();
  const cards = getAllCards();
  const nextId = cards.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  const row = [nextId, card.word || '', card.pos || '', card.meaning || '', card.example || '', card.root || ''];
  sheet.appendRow(row);
  return Object.assign({ id: nextId }, card);
}

function updateCard(id, card) {
  const sheet = getSheet();
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (Number(rows[i][0]) === id) {
      sheet.getRange(i + 1, 1, 1, 6).setValues([[id, card.word || '', card.pos || '', card.meaning || '', card.example || '', card.root || '']]);
      return Object.assign({ id }, card);
    }
  }
  return null;
}

function deleteCard(id) {
  const sheet = getSheet();
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (Number(rows[i][0]) === id) {
      sheet.deleteRow(i + 1);
      return true;
    }
  }
  return false;
}

function createResponse(data, status) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const action = e.parameter.action || 'list';
  const id = e.parameter.id ? Number(e.parameter.id) : null;

  if (action === 'list') {
    return createResponse(getAllCards(), 200);
  }

  if (action === 'get' && id) {
    const card = findCardById(id);
    return createResponse(card || { error: 'Not found' }, card ? 200 : 404);
  }

  return createResponse({ error: 'Invalid action' }, 400);
}

function doPost(e) {
  const action = e.parameter.action || 'create';
  if (action !== 'create') {
    return createResponse({ error: 'Invalid action' }, 400);
  }

  const payload = JSON.parse(e.postData.contents || '{}');
  const card = createCard(payload);
  return createResponse(card, 201);
}

function doPut(e) {
  const action = e.parameter.action || 'update';
  const id = e.parameter.id ? Number(e.parameter.id) : null;
  if (action !== 'update' || !id) {
    return createResponse({ error: 'Invalid action' }, 400);
  }

  const payload = JSON.parse(e.postData.contents || '{}');
  const card = updateCard(id, payload);
  if (!card) {
    return createResponse({ error: 'Not found' }, 404);
  }
  return createResponse(card, 200);
}

function doDelete(e) {
  const action = e.parameter.action || 'delete';
  const id = e.parameter.id ? Number(e.parameter.id) : null;
  if (action !== 'delete' || !id) {
    return createResponse({ error: 'Invalid action' }, 400);
  }

  const ok = deleteCard(id);
  return createResponse({ deleted: ok ? id : null }, ok ? 200 : 404);
}

function doOptions() {
  return createResponse({}, 204);
}

---

## 3. 部署 Apps Script 為 Web App

1. 儲存 Apps Script 專案（按左上角的儲存按鈕）。
2. 點選 `部署` -> `新增部署`。
3. 選擇 `Web App`：
   - `執行應用程式的使用者`：選 `我`（或你的 Google 帳號）。
   - `可以存取應用程式的人員`：選 `任何人` 或 `任何知道連結的人`；如果只是內部使用，也可改成 `同一組織內的任何人`。
4. 部署完成後，會得到一個 `Web App URL`，格式大致為：
   - `https://script.google.com/macros/s/ABCDE12345/exec`
5. 複製這個 URL，後面會在前端 `/app.js` 和 `/manage.js` 使用。

> 注意：如果你要透過瀏覽器直接測試，`GET` 參數格式為 `?action=list`、`?action=get&id=2`。

---

## 4. 修改前端卡片頁面 (`index.html` / `app.js`)

### 4.1 設定 Web App URL

在 `app.js` 的最上方加上一個常數，用你的 Web App URL 替換：

```javascript
const API_BASE = 'https://script.google.com/macros/s/ABCDE12345/exec';
```

### 4.2 修改 `fetchCards()` 為 Google Sheets API

把原本的 `fetch('/api/cards')` 改成：

```javascript
const response = await fetch(`${API_BASE}?action=list`);
```
```

### 4.3 確保前端資料欄位對應

目前卡片頁面使用欄位：
- `word`
- `meaning`
- `pos`
- `example`
- `root`

這些欄位與 Google 試算表欄位名稱對應即可，不需要額外改動 `index.html`。

---

## 5. 修改管理頁面 (`admin.html` / `manage.js`)

### 5.1 設定 Web App URL

在 `manage.js` 的最上方加上：

```javascript
const API_BASE = 'https://script.google.com/macros/s/ABCDE12345/exec';
```

### 5.2 更新 `fetchCards()`

原本呼叫本機 `/api/cards`，改成：

```javascript
const response = await fetch(`${API_BASE}?action=list`);
```
```

### 5.3 更新 `selectCard(id)`

把原本的 `fetch(`/api/cards/${id}`)` 改為：

```javascript
const response = await fetch(`${API_BASE}?action=get&id=${id}`);
```
```

### 5.4 更新儲存邏輯

`saveCard(data)` 內的 POST/PUT 要改成 Web App URL：

```javascript
const method = activeId ? 'PUT' : 'POST';
const url = activeId ? `${API_BASE}?action=update&id=${activeId}` : `${API_BASE}?action=create`;
```
```

這樣管理頁面就會直接把資料送到 Apps Script。

### 5.5 更新刪除邏輯

把 `deleteCard()` 中的 URL 改成：

```javascript
const response = await fetch(`${API_BASE}?action=delete&id=${activeId}`, {
  method: 'DELETE'
});
```
```

### 5.6 檢查欄位是否完整

管理頁面欄位應包含：
- 英文單字 `word`
- 詞性 `pos`
- 中文翻譯 `meaning`
- 例句 `example`
- 字根分析 `root`

目前 `admin.html` 已經具備這些欄位，如有需要可加上 `placeholder` 或 `required`。

---

## 6. 測試流程

1. 先在 Google 試算表中填一筆資料，確認 `id` / `word` / `pos` / `meaning` / `example` / `root` 都正常。
2. 在 Apps Script 網頁中部署後，測試 `GET` 請求：
   - `https://.../exec?action=list`
   - `https://.../exec?action=get&id=1`
3. 本地前端測試卡片頁面是否能正確讀到資料。
4. 在 `admin.html` 中新增一筆單字，確認按 `儲存變更` 後，試算表資料是否更新。
5. 修改現有單字、刪除單字，確認更新、刪除也都能寫回試算表。

---

## 7. 重要注意事項

- `Web App URL` 一定要填到 `API_BASE`，否則前端仍會呼叫本機 `cards.json` 或本機 API。
- Apps Script 需要取得試算表存取權限，部署時請選擇「執行應用程式的使用者」為你自己，並設定開放可存取對象。
- 如果前端從不同網域呼叫 Apps Script，可能需要處理 CORS。上述 Apps Script 版本使用 `ContentService`，如果遇到 CORS 錯誤，請改成在 `doGet` / `doPost` 中回傳 `HtmlService.createHtmlOutput` 也能處理，但最簡單是直接在瀏覽器端測試。
- 建議先以小量資料測試，確認 `id` 自動遞增、`update`、`delete` 功能正常。

---

## 8. 可選：保留本機 `cards.json` 作備援

如果你希望在本地測試時仍可使用 `cards.json`：
1. 保留 `server.py` 原來的本機 API。
2. 只在正式上線階段把 `API_BASE` 改成 Apps Script URL。
3. 或是把 `API_BASE` 改成變數，根據環境切換 `localhost` 或 Apps Script。

---

## 9. 建議命名與版本管理

- 試算表：`Vocabulary Cards`
- Apps Script 檔案：`VocabularyCardsAPI`
- 前端變數：`API_BASE`

這樣你之後如果要維護或擴充欄位，會比較好辨識。
