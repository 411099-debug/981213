部署步驟（Google Apps Script -> Web App）

1. 建立試算表
   - 在 Google Drive 建立一個新的 Google 試算表（Spreadsheet）。
   - 從網址複製試算表 ID（在 https://docs.google.com/spreadsheets/d/<<SPREADSHEET_ID>>/edit 中的 <<SPREADSHEET_ID>>）。

2. 建立 Apps Script 專案
   - 前往 https://script.google.com，點選「新專案」。
   - 把 `Code.gs` 內容貼上。
   - 修改 `SPREADSHEET_ID` 變數為你在第一步取得的 ID。

3. 權限與部署
   - 點選右上角「部署」→「新增部署」。
   - 選擇類型為「網頁應用程式（Web app）」。
   - 設定：
     - 執行應用程式的身分（Execute as）：選「我自己」。
     - 可存取的對象（Who has access）：選「任何人（包含匿名）」。
   - 按下部署並完成授權流程（授權所需的 Google 帳號權限）。
   - 部署完成後會看到一個 Web App URL（形如 `https://script.google.com/macros/s/XXXXX/exec`），複製此 URL。

4. 測試前端
   - 在 `index.html` 的頁面中把剛才複製的 Web App URL 貼到「GAS Web App URL」欄位。
   - 填寫表單並按「送出資料」。
   - 返回試算表，應會看到新的一筆資料被加入到 `FormResponses` 工作表。

備註
 - 若前端發生 CORS 錯誤，請確認 Web App 設為「任何人（包含匿名）」。
 - 若需更高安全性，可在 `Code.gs` 加入簡易驗證（例如在 payload 中指定一個金鑰，並在 doPost 檢查）。
