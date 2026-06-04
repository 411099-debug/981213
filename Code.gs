// Code.gs - Google Apps Script
// 功能：接收前端 POST 的 JSON，並將欄位寫入指定試算表的最後一列。

// ==== 使用前設定 (請修改為你的 Spreadsheet ID) ====
var SPREADSHEET_ID = 'REPLACE_WITH_YOUR_SPREADSHEET_ID'; // 從試算表 URL 取得
var SHEET_NAME = 'FormResponses'; // 欲寫入的工作表名稱

// doPost 處理 POST 請求
function doPost(e) {
  // e.postData.contents 會包含原始字串（JSON）
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return _jsonResponse({ status: 'error', message: '無效的請求 (no postData)' });
    }

    // 解析前端傳來的 JSON
    var payload = JSON.parse(e.postData.contents);

    // 開啟試算表與工作表
    var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    var sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      // 若工作表不存在，建立並加入標題列
      sheet = ss.insertSheet(SHEET_NAME);
      var headers = ['Timestamp','Name','Phone','IDNo','Postal','Address','Company','CompanyTax'];
      sheet.appendRow(headers);
    }

    // 準備要寫入的欄位（可依需求增減欄位）
    var row = [
      new Date(),
      payload.name || '',
      payload.phone || '',
      payload.idno || '',
      payload.postal || '',
      payload.address || '',
      payload.company || '',
      payload.companyTax || ''
    ];

    // 將資料加入最後一行
    sheet.appendRow(row);

    return _jsonResponse({ status: 'success', message: '已寫入試算表' });
  } catch (err) {
    return _jsonResponse({ status: 'error', message: err.toString() });
  }
}

// 輔助：回傳 JSON（GAS 會自動處理 CORS 於 Web App 的情況）
function _jsonResponse(obj) {
  var output = ContentService.createTextOutput(JSON.stringify(obj));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

// 可選：處理 preflight（若需要）
function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({status:'ready'})).setMimeType(ContentService.MimeType.JSON);
}

/*
  使用說明：
  1. 在 Google Apps Script (script.google.com) 建立新專案。
  2. 貼上本檔案，並將 SPREADSHEET_ID 改成你的試算表 ID（例如：https://docs.google.com/spreadsheets/d/<<ID>>/...）。
  3. 儲存並部署：點選「部署」→「新增部署」→ 類型選「網頁應用程式 (Web app)」。
     - 執行應用程式的身分：選「我自己（你的帳號）」
     - 可存取的對象：選「任何人（包含匿名）」
  4. 部署後會得到一個 Web App URL，將該 URL 貼到前端的 GAS Web App URL 欄位，然後送出表單測試。

  注意：若要強化安全性，可在前端與 GAS 間加入簡單的驗證（例如 API Key），或使用 OAuth 以限定存取。
*/
