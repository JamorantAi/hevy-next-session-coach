# Hevy · Next Session Coach

Hevy Labs 比赛作品（€11,000，2027-01-17 截止，以主办方页面复核为准）。
根据最近训练 + 睡眠/酸痛/断练天数，生成下一次训练计划（每条附原因）和提醒话术。

## 状态（2026-12-17）
- 公开仓库 https://github.com/JamorantAi/hevy-next-session-coach 与
  GitHub Pages https://jamorantai.github.io/hevy-next-session-coach/
  已于 2026-12-16 上线验证（/callback 可达）；尚未正式提交。
- Hevy 免费账号 aihjmaixj 已注册（未绑卡）；个人 API key 是 Pro 功能，不走。
- OAuth 应用「Next Session Coach」已建（Development，只读 scopes：
  read-workout/read-routine/read-exercise/read-profile，可连至多 10 个账号测试）。
  Redirect URI: https://jamorantai.github.io/hevy-next-session-coach/callback
- client_secret 创建时只显示一次、当时未保存 → 部署后端前在
  developers.hevy.com/apps 应用页 Rotate 重置一次，直接存进后端密钥管理，
  不要写进代码/仓库/聊天。
- 账号目前 0 次训练：接通后先在 Hevy 里记一次真实训练，否则只能回退 mock。

## 文件
- `index.html` 原型 + 「连接 Hevy」授权跳转；授权成功后用真实记录生成计划，
  无真实记录时用 mock（页面明示）。
- `callback.html` 授权回调：校验 state，把一次性 code 发给 token 交换服务。
- `hevy-data.js` Hevy workouts → 教练 HISTORY 格式映射（已用 mock API 数据自测）。
- `server/token-exchange.mjs` Cloudflare Worker 模板：服务端用 secret 换 token、
  拉最近 10 次训练、返回映射后的 history。secret 只放 Worker 环境变量。

## 上线步骤（免费路线）
1. ~~建 GitHub 仓库 hevy-next-session-coach，开 GitHub Pages~~ 已完成（2026-12-16）。
2. 部署 Worker（Cloudflare 免费层）：设 HEVY_CLIENT_ID 变量 +
   `wrangler secret put HEVY_CLIENT_SECRET`（Rotate 后的新 secret）。
3. 把 Worker 地址填进 callback.html 的 TOKEN_ENDPOINT 后重新发布。
4. 用自己账号走一遍授权，记一次训练后确认真实数据载入。
5. 按提交包文案填 Typeform 正式提交，更新任务大厅。
