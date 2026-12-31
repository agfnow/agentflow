# Agentflow 10.0.4

[繁體中文](README.zh-tw.md) · [Guide](skills/agentflow/docs/README.md) · [Changes](CHANGELOG.md)

Save a request in your project notebook and run `godev` to pick up where you left off. Agentflow records decisions, checks and remaining questions alongside the work.

## Install

Use Node.js 20+ and Git. Choose one installation method per host.

- Download [agentflow-10.0.4.zip](https://github.com/agfnow/agentflow/releases/download/agentflow-v10.0.4/agentflow-10.0.4.zip) and extract the entire `agentflow/` folder, including hidden files, into your project's `.agents/skills/` for Codex or `.claude/skills/` for Claude Code.

- With the skills CLI run `npx skills add agfnow/agentflow --skill agentflow`.

- In Claude Code run `/plugin marketplace add agfnow/agentflow` and then `/plugin install agentflow@agentflow`.

Restart the host. For a new project follow the [setup guide](skills/agentflow/docs/README.md). Setup can commit files. Automatic commits and pushes default to on, subject to permissions. Back up settings and finish pending queues before upgrading an existing project.

## Versions

Plugin or Git installs tracking `agfnow/agentflow` move to v10 when updated, including by auto-update if enabled. To stay on v9, disable auto-update, remove the original marketplace if present, then install from `agfnow/agentflow-v9` main. Do not install both together.

For parallel queues install [agf-looper](https://github.com/agfnow/agf-looper) manually. Ordinary notebook work needs only Agentflow.
