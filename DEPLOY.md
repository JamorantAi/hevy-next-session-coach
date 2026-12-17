# Hevy Next Session Coach · 部署手册（免费路线）

目标：GitHub Pages 托管前端 + Cloudflare Worker（免费层）做 OAuth token 交换。
截止：北京时间 2027-01-17 15:59（Hevy Labs，€11,000）。
红线：client_secret 只存 Worker 环境变量，绝不进代码/仓库/聊天；不绑卡。

## 现状核对（2026-12-17 更新）
- OAuth 应用「Next Session Coach」已建（Development，只读 scopes，可连 10 账号）。
- Redirect URI 已注册：`https://jamorantai.github.io/hevy-next-session-coach/callback`
- client_id 已写在 index.html 授权跳转中（公开标识，非 secret）。
- client_secret 创建时只显示一次、未保存 → 部署前必须 Rotate。
- 账号目前 0 次训练；接通后需先记一次真实训练。
- Worker 已部署：`https://hevy-token-exchange.aihjmaixj.workers.dev/`（2026-12-17 实测 GET 返回 405 POST only，CORS 限定 jamorantai.github.io）。
- callback.html 的 `TOKEN_ENDPOINT` 已填入上述 Worker 地址，待同步 GitHub/Pages 生效。
- HEVY_CLIENT_ID 变量设置中；HEVY_CLIENT_SECRET 待用户亲自在 Hevy 开发者站 Rotate 后直接填入 Worker 环境变量（不经聊天/代码/仓库）。
- 仓库 https://github.com/JamorantAi/hevy-next-session-coach 与 Pages https://jamorantai.github.io/hevy-next-session-coach/ 已于2026-12-16上线实测200，/callback可达；演示视频已上传 https://youtu.be/_F4RJ6mD1Jg ；剩余：同步 callback 到 GitHub、用户亲自 Rotate secret 填入 Worker、记一次真实训练端到端验证、Typeform 正式提交。

## 1. GitHub Pages（前端）
1. 建公开仓库 `JamorantAi/hevy-next-session-coach`。
2. 放入文件（仓库根目录）：
   - `index.html`（原型 + 连接授权）
   - `callback.html`（授权回调）
   - `hevy-data.js`（数据映射，Worker 也引用）
   - `hero.mp4`（2.7MB，Pages 单文件上限内）
   - 不要放 `server/` 里的任何 secret；Worker 代码可放仓库但无密钥。
3. Settings → Pages → Source: Deploy from branch `main` / root。
4. 核对地址：
   - 首页 `https://jamorantai.github.io/hevy-next-session-coach/`
   - 回调 `https://jamorantai.github.io/hevy-next-session-coach/callback`
     （Pages 对 callback.html 提供无扩展名访问；若 404，改放 `callback/index.html`
     并确认与已注册 Redirect URI 完全一致，必要时在 Hevy 应用页改 Redirect。）
5. 打开首页确认：计划生成、提醒话术、hero 视频、mock 数据明示正常。

## 2. Cloudflare Worker（token 交换，免费层）
1. 注册/登录 Cloudflare 免费账号（不绑卡；若弹绑卡立刻停）。
2. 本地装 wrangler 后，在 `server/` 下建 `wrangler.toml`：
   ```toml
   name = "hevy-token"
   main = "token-exchange.mjs"
   compatibility_date = "2026-12-16"
   [vars]
   HEVY_CLIENT_ID = "<index.html 里的 client_id>"
   ```
   注意：token-exchange.mjs 从 `../hevy-data.js` 导入 mapWorkouts，
   部署前先 `wrangler deploy --dry-run` 验证打包能解析该导入；
   若报错，把 hevy-data.js 复制为 server/hevy-data.mjs 并加
   `export { mapWorkouts }`、改导入路径后重试。
3. Rotate secret：developers.hevy.com/apps → Next Session Coach →
   Rotate client_secret → 新 secret 只粘贴到下一步命令提示中：
   ```
   wrangler secret put HEVY_CLIENT_SECRET
   ```
4. `wrangler deploy`，记下 Worker 地址，如
   `https://hevy-token.<account>.workers.dev`。
5. 把地址填进 callback.html：
   `const TOKEN_ENDPOINT = "https://hevy-token.<account>.workers.dev/exchange";`
   （Worker 不区分路径，/exchange 只是约定。）提交推送，等 Pages 更新。
6. Worker 已限定 CORS 来源为 https://jamorantai.github.io；
   access_token 只在 Worker 内使用、不回传浏览器，只回映射后的 history。

## 3. 部署后验证清单
- [ ] 首页点「连接 Hevy」→ 跳 Hevy 授权页，scopes 为只读四项。
- [ ] 授权后回到 /callback，state 校验通过，显示连接成功与载入动作数。
- [ ] 若账号 0 训练：先在 Hevy App/网页记一次真实训练（至少一个动作、
      一组重量+次数），再重新连接授权拉数据。
- [ ] 首页显示「已连接 Hevy（用户名），使用真实训练记录」，历史列表为真实动作。
- [ ] 改睡眠/酸痛/断练天数，计划与提醒话术随之变化、每条附原因。
- [ ] 断开/取消授权路径：callback 显示取消提示，可返回重试。
- [ ] 仓库与页面源码中搜不到 client_secret（只应出现在 Worker secret 里）。
- [ ] 录 ≤3 分钟演示视频（连接→真实数据→生成计划），链接填入提交表。

## 已知缺口
- refresh_token 未存储：access_token 约 1 小时，演示够用；
  正式上线需服务端存 token 并刷新（代码中已标注）。
- Development 模式限 10 个连接账号；提交前确认 Hevy Labs 是否要求
  应用转 Production，按官方规则处理。
- 真实数据未验证：API 字段以文档形状映射，首连后核对 workouts 返回。
