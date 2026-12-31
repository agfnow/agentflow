# Agentflow 10.0.4

[English](README.md) · [使用指南](skills/agentflow/docs/README.tw.md) · [版本紀錄](CHANGELOG.md)

把需求寫在專案筆記，再輸入 `godev`，就能從上次停下的地方接續。Agentflow 會記下決定、驗證結果和待答問題。

## 安裝

請準備 Node.js 20 以上版本與 Git。每個主機選一種安裝方式。

- 下載 [agentflow-10.0.4.zip](https://github.com/agfnow/agentflow/releases/download/agentflow-v10.0.4/agentflow-10.0.4.zip)，將整個 `agentflow/` 資料夾連同隱藏檔解壓縮到專案內。Codex 放在 `.agents/skills/`，Claude Code 放在 `.claude/skills/`。

- 使用 skills CLI 時執行 `npx skills add agfnow/agentflow --skill agentflow`。

- 使用 Claude Code 時先執行 `/plugin marketplace add agfnow/agentflow`，再執行 `/plugin install agentflow@agentflow`。

重新啟動主機。新專案請依[使用指南](skills/agentflow/docs/README.tw.md)設定。初始化可能提交檔案。自動提交和推送預設開啟，執行時仍須符合權限。既有專案升級前請備份設定並完成佇列工作。

## 版本選擇

從 `agfnow/agentflow` 安裝的外掛或 Git 副本會在更新時升到第 10 版，包括已啟用的自動更新。若要保留第 9 版，請關閉自動更新，移除原有市集來源，再從 `agfnow/agentflow-v9` 主分支安裝。請勿同時載入兩版。

需要平行佇列時，請手動安裝 [agf-looper](https://github.com/agfnow/agf-looper)。一般筆記工作只需要 Agentflow。
