# Agentflow

[English](README.md)

把完整的 agentflow 資料夾解壓縮到已授權的技能搜尋目錄，保留隱藏檔。使用 Node 20 以上版本與 Git。到解壓縮後的資料夾執行 `npm test`，無須另裝相依套件。可直接執行 `node /絕對路徑/agentflow/scripts/agf.js`，或將套件的執行檔設為 `agf`。需要切換目錄時，先檢查 `agf shell zsh`、bash 或 powershell 產生的函式，再確認名稱沒有衝突。保留原有的 ag，並確認既有的 agf 指向此版本。

在 Claude Code 互動終端機使用筆記前，請先確認 Bash 不會自動預覽檔案差異。可用 `claude --settings '{"bashEditDiffEnabled":false}'` 啟動測試工作階段，先用合成資料驗證。若終端仍顯示筆記差異，請停止使用該工作階段處理私人內容。

新專案可先把套件放入 `.agents/skills/agentflow`（Codex）或 `.claude/skills/agentflow`（Claude Code）。從專案根目錄的一般終端機執行一次 `node .agents/skills/agentflow/scripts/agf.js init`。Claude Code 將路徑開頭換成 `.claude`。需要可用的 Git 提交身分，以及寫入專案與 Git 中繼資料的權限。初始化會視需要建立 Git、設定本機精確認領排除規則、準備 AGENTS.md 與 CLAUDE.md、提交設定檔。開新 session 後即可使用。遇到權限或指示衝突請停止，不能手動造鎖。既有專案沿用 ag.json，不會自動改寫舊指示。Git 本機排除規則不隨 clone 傳遞。每個工作階段只啟用一套流程。回退時先停寫，保留工作紀錄和未結認領，再切回原技能與啟動指示。

- 助手會先找能滿足目前需求的簡單做法，在規劃、實作、接手與審查時核對範圍和必要保障。即使沒有設計檔也會檢查，無須另下 `simple-check`。審查者的建議不會自動變成工作項目。

- 永久證據放在筆記旁的 artifacts/A-NNN/，保留既有檔案。

- 即使關閉 inline-reply，詢問能否放心使用或有重大風險影響下一步時，仍會在收據前簡短提示。明確要求只留紀錄時除外。推送工作紀錄須另有涵蓋目的地的授權。功能分支合併只有取得該授權才能加上 `--publish-records`。否則可能已完成本機合併，推送仍待處理。
- 新專案預設 `zh-tw`，英文可指定 `--lang en-us`。以 `noag: <任務>` 開頭，這個 session 後續與受派工作都略過 Agentflow，其他專案規則照常生效。`nolog:` 則仍使用 ag，只是不記錄。既有專案保留設定與啟動檔。經授權升級時，可從新初始化的範例複製 Agentflow 區塊，僅取代兩份啟動檔內的舊區塊。
- `godev` 接續工作。問題會存入當輪提問，請依更新通知的路徑查看回覆。開啟 inline-reply 可同步顯示回覆。`nolog:` 讓該次請求不留工作紀錄。

- 在上一輪新增或更新的本機 Markdown 報告中，另起一行寫 `+jx: 請補上範例`。

  下次執行 `godev` 時，代理人會自動檢查已登記的報告，先核對留言來源再處理。

  若在更早的報告留言，請附上檔案路徑。

- 原創設計、創意製作與重要架構方案預設優先 Opus/high。事實比較、驗收報告和一般修字沿用主模型。明示指定與必要審查仍優先。

- 規畫時指定 `3ways`，讓 Claude 與 Codex 各自起草、交換意見並相互質疑。先確認模型與推理強度可用。規畫本身不授權實作。`spec-out` 撰寫規格，`simple-check` 檢查計畫，`deep-review` 深入檢查成果。

- `append-rounds` 可排入後續工作。`brownfield` 先釐清既有行為，`design-sync` 逐項確認後才同步，`eli5:` 之後的文字只當作解說素材。

- 在聊天中輸入 [`full-explore`](../references/full-explore.md)，取得本機交接索引、程式碼與測試位置、架構圖、流程圖和離線互動教材。用 `godev` 接續。若要不留工作紀錄，請用 `nolog: full-explore`，續作時附上先前的進度。走讀期間不改產品、不連線到外部服務、不檢查更新，也不提交或推送。

- `agf newft blue` 建立功能分支，`agf mergeft blue` 合併，`agf dropft blue` 在安全檢查後放棄。終端機功能紀錄支援英文和繁體中文。Linux 在 Git 共用目錄留存工作目錄。

- 使用支援檔案權限規則的 GitHub Copilot CLI 時，請以 `copilot --deny-tool='read(ag.json)'` 啟動並允許本機 Node 檢查。這項規則能阻止內建工具直接讀取設定檔，無法過濾 shell 輸出。請勿將機密資料放入專案設定。詳見 [copilot.md 第 3–11 行](../references/copilot.md#L3)。平行佇列由選用的獨立套件 agf-looper 管理。

使用前請確認[工作與核准流程](../references/work.md)及 [Git 交付權限](../references/git.md)。自動提交與推送預設開啟，設計與追蹤表的核准關卡預設關閉。省略紀錄不影響必要的驗證、審查與草稿保存。

你和代理為同一件工作編輯同一份檔案時，代理會一併提交雙方的修改。

例如，工作筆記裡尚未提交的提問會和回覆一起提交。

只有你建立或修改的檔案不會自動提交。

其他工作的變更和暫存狀態會保留。

無法安全拆分時，代理會保留受影響的變更並說明原因。

只要有一筆待推送的 commit 與授權任務無關或無法確認來源，就會停止整批推送。

## 筆記格式

繁中筆記依序使用「狀態、專案、筆記本、工作目錄、分支、目前工作、已驗證、下一步、封存紀錄」。

每輪以「提問」和「回覆」標示，末尾的「問題（批次列出；每題附建議預設值）」會列出「建議預設值」，沒有問題時寫「無。」。完成通知使用「已更新」。

低風險變更的標題寫作 `## 本次變動風險評估：**低**`。

## 設定與復原

switches.assist-mode 預設 mid。low 只管簿記、交付、既有規範與明確指定的進階工作。off 停用 ag，強制政策請放獨立指示或 CI。writing-guide 預設 on，改 off 仍保留語言、格式與原文。舊專案不必補鍵。先結清現有 claim，經授權後將 AGENTS 中舊版強制讀取 project-rules 的生成句改成依技能路由載入，保留自訂文字，重開 session。每七個 UTC 日最多檢查一次更新。

macOS 一般筆記結案時，finish 會把已核驗的認領標記移到筆記旁的 .ag-released/。此私有目錄由 Git 忽略，每輪保留一個小檔案，匯出專案時請排除。功能分支工作樹清理仍須使用系統垃圾桶。

Linux 清理後讀取留存 checkout 同層 restore.json，以 git worktree add --detach NEW REF 還原，核對 HEAD 與 expectedTip。比對留存檔案並選擇性還原未提交內容，勿複製 .git。保留私有 ref 與備份，禁止 mirror push。中斷時先查 git worktree list、分支與 ag-retained-*，確認身分後再重試。

在專案實體根目錄執行 `agf route` 即可辨識模式，不讀筆記。僅接受 off、low、mid。low 可單次指定進階命令，不變更預設。工作中切換先保留所有權及待核准事項，降低模式請開新對話。[筆記](../references/records.md)說明 notebook.js，[Git 交付](../references/git.md)說明提交檢查，[設定](../references/setup.md)說明如何預留更新日期。

## 從 v9 或較早的 v10 升級

先保留舊技能，停下寫入、處理未結認領、問題和 Looper 佇列，備份工作區，確認本次只啟用一份新技能。

在專案根目錄執行 `agf migrate --check`。沒有安裝命令時，改用 `node /完整路徑/agentflow/scripts/agf.js migrate --check`。

- `current` 代表設定不用改寫。仍須檢查 AGENTS.md、CLAUDE.md 內的舊版啟動區塊、hooks、筆記位置、角色設定與本機 Git 排除項目。同為 schema 15 不代表這些都相容。
- `migration-required` 代表需轉換已知欄位或補上本機排除規則。確認來源、版本與授權後，在已提交設定的閒置主工作區執行 `agf migrate --apply`。需有原筆記。轉換設定後在家目錄的 .agf-backup-* 保留原檔及雜湊。備份可能含敏感資料，切勿上傳。
- `blocked` 時保留原狀，依 [遷移指引](../references/migration.md) 交由主代理處理。不要重跑 init、刪鎖、用範本覆蓋舊資料或重播佇列。舊根目錄設定、跨路徑搬移、v8、未知版本與衝突不在自動轉換範圍。
- 再跑 `agf route`、`agf migrate --check`，檢查第二次沒有改檔。開新對話，確認 `godev` 可接手且舊紀錄未變。設定檔不會自動提交或推送。回退前先停寫，只有目前雜湊仍符合該次轉換結果才可在核准後還原備份與舊技能。

在最新空白提問區以「+ 空格」寫入新指示，完成上一輪後可先執行 `/clear` 再輸入 `godev`。不要貼入秘密或把主機的對話留存當成 Agentflow 筆記。

直接在聊天開頭使用 `noop:`、`off:` 或 `skip:`，只在該次視同 `nolog:`。整個工作階段停用請用 `noag:`。教材、範例與引文不觸發。這些選項無法控制主機自有留存。

需要訪談請使用 `spec-out` 並說明節奏。已確認的決定不必重問。跨組批次執行仍需另裝相容的 agf-looper，並核對兩邊的必要審查與測試規則。

從 9.2.5 升級時，先停寫並將舊技能完整備份到專案外，再換掉各安裝位置的整份技能。

請保留專案的 .agentflow，勿合併新舊模板或重跑 init。

若舊模板被判為另一個來源，先核對原始發行檔，確認是舊技能後才移出搜尋範圍。

遇到兩份真正的設定請停止。

若檢查回傳 ownerExclude 為 true 且 settings 為 false，經授權執行 `agf migrate --apply` 只會補本機 Git 的 owner 排除規則，保留預填提問。

再跑一次檢查，確認 current 後再接手。
