# STATUS — 进度看板

> 多 agent / 跨会话的实时同步点。**开工先读这里,收尾更新这里。**
> 最后更新:2026-12-25

## 当前焦点

**流水搜索/筛选交付**:独立页 `/search`(关键词匹配备注/商户/分类名 + 类型/分类筛选,全历史范围),首页 🔍 入口,TC-S 5 例。P0 记账块需求全部落地。P4 剩余:离线壳、通知推送、自动记账(见路线图)。

## 已完成 ✅

- **P0 基础记账**(全部):手动记一笔、编辑/删除、批量修改(+撤销)、OCR 单张+批量导入(去重、存疑、商户映射学习)、月度汇总、按日分组、月份切换
- **P1 基金记账与投资管理**(全部):持仓截图 OCR、同名基金按代码归一、投资总览、详情(跨期涨跌幅表+走势图+汇总)、手动记/补录/删除
- **P2 消费分析**:环比(本月 vs 上月)、近 6 月支出趋势柱状、当月支出分类结构条形;入口在「我的 → 消费分析」(`/analysis`)
- **P3 预算体系**:分类常设月度额度(ADR 0009,新表 `budgets`);`/budget` 设置页;分析页执行进度条(≥80% 预警、超支标红);首页超支提醒卡(点击进分析)
- **P3 异常支出检测**(ADR 0014,零新表):近 3 月基线,单笔 >3× 单笔均值 / 分类 >2× 月均即报(≥¥50、基线 ≥3 笔);首页 🔎 提醒条 + 分析页红色区块
- **P3 净资产 + 月度报告**(ADR 0013,无新表):`/networth`(现金结余=初始+历史收支,基金取最新快照,构成条);`/report`(结余/支出环比/分类 Top5/最大单笔/预算执行,月份可切换);「我的」入口
- **P3 周期支出**:登记订阅/房租等固定支出(ADR 0010,新表 `recurring`);`/recurring` 管理页;流水候选识别(近 3 个自然月同名同金额)一键采纳;「记一笔」自动入账并顺延;到期前 7 天/过期首页琥珀提醒卡
- **OCR 多 provider**:claude / byteplus(默认 Seed-2.0-lite)/ mock;交易与基金识别共用 callVision
- **P4 访问保护**:登录 + 注册(可 `ALLOW_REGISTER=0` 关闭)、HttpOnly 会话(库存 sha256,可吊销)、`proxy.ts` 中央守卫(未登录页面→/login、API→401,新路由默认受保护)、「我的」显示用户+退出登录;共享账本不按用户隔离(ADR 0012,新表 `users` `sessions`)
- **分类/账户管理**:/categories(支出/收入分组、新增带图标与类型、行内改名、删除)、/accounts;删除受外键保护(使用中 409 提示);改名同步全部历史;TC-CM 4 例
- **导出 CSV**:/api/export?type=transactions|funds(UTF-8 BOM 防 Excel 乱码、金额转元、CSV 转义 + 防公式注入);「我的·数据管理」两个直连下载入口;TC-EX 3 例
- **P4 AI 财务问答**:/ask 页(输入 + 快捷问题);lib/ai 聚合汇总事实(不外发逐笔明细)→ claude/byteplus 同款 provider;OCR_MOCK 确定性回答;严禁编造数字的系统提示;TC-AI 3 例
- **P4 PWA 加主屏**:app/manifest.ts(standalone、主题色、192/512 图标)、layout 注入 manifest/apple-web-app/theme-color;manifest 与图标加入 PUBLIC_PATHS(守卫放行无凭证请求);TC-PW 3 例
- **P4 部署套件(macOS)**:`npm run setup` 一键搭建;`scripts/macos-setup-server.sh`(launchd 常驻自启 + 每日 03:30 自动备份);`npm run backup`(SQLite 在线备份 + OCR 原图,保留 30 份);[docs/部署.md](部署.md) 指南;形态=MacBook 常开 + Tailscale 内网(ADR 0011)
- **单机版(无后端)**:演示版升级为可日常使用的单机版(单 HTML + localStorage,双击可开)——补齐净资产总览、月度报告、异常支出检测(同 ADR 0014 规则)、分类管理(增/改名/删,使用中保护)、导出 CSV(BOM+防公式注入)、AI 问答(本地规则计算);旧 localStorage 数据自动迁移;冒烟链扩至全功能;见 [演示版.md](演示版.md)
- **单机版安卓适配**:补 viewport/charset meta(真机不再缩成桌面版);localStorage 不可用(content:// 不透明来源)时降级内存存储 + 琥珀提示条,页面保持完整可用;文档三方式指引(Artifact / file:// / Termux 静态服务,含选择表与实机待确认注)
- **CI/CD 管线**:GitHub Actions(`.github/workflows/ci.yml`:push/PR → lint + 构建 + 72 E2E + 7 单测,失败上传报告产物);MacBook 自动部署(`scripts/auto-deploy.sh` + launchd `com.jizhangben.deploy` 每 10 分钟:拉取→迁移→构建→重启,构建失败回滚上一版);[极简需求清单.md](极简需求清单.md) 一页版需求对照
- **BytePlus 云发布管线**(ADR 0015,可选形态):`deploy-byteplus.yml`(CI 绿后 SSH 发布,未配 secrets 安静跳过)+ `byteplus-setup-server.sh`(Ubuntu ECS 一键:Node20 + systemd 常驻/每日备份/10 分钟轮询兜底 + sudoers 白名单)+ auto-deploy.sh 泛化(launchctl/systemctl 按平台分支);[部署-BytePlus.md](部署-BytePlus.md) 全流程指南(安全组只开 22、Tailscale 内网、数据上云取舍)
- **流水搜索/筛选**:`/search` 独立页(关键词 LIKE 备注/商户 + 分类名命中展开、类型 chips、分类下拉,URL 驱动可回退;全历史范围,上限 200 条,支出/收入合计行);复用 `TransactionList`(批量操作在搜索结果同样可用);首页 hero 🔍 入口;TC-S 5 例
- **文档/记忆体系**:规范 + adr + memory + journal + STATUS + README + 页面流程图 SVG

## 进行中 🔧

- 无

## 待办 ⬜

- 页面架构落地(续):PageHeader / Card / ProgressBar 等组件抽取(AlertStrip + 首页提醒源列表已完成)
- 单机版可选补齐:账户维度(真实应用有账户管理,单机版流水暂无账户字段)、基金走势图

> P3 / P4 完整演进规划见 [路线图.md](路线图.md)。

- P4 剩余:离线壳(Service Worker)、通知推送、自动记账
- 可选增强:基金快照行内编辑、搜索的账户/时间段筛选(关键词/类型/分类已落地)

## 观察项 👀

- TC-F4 在一次全量运行中偶发失败(单跑与后续 3 次全量均绿,失败产物已被覆盖无法定位);trace 保留策略已开,再现时凭 trace 定位补修复用例

## 阻塞 / 待用户 🚧

- 用户需在 `.env.local` 填 `ARK_API_KEY` 并在 ModelArk 控制台开通 Seed-2.0-lite,才能实测 BytePlus 真实识别;当前演示/测试用 mock。

## 关键指标

- 测试:77 E2E(+TC-S 5;+TC-CM 4;+TC-EX 3;+TC-AI 3;+TC-PW 3;+TC-AX 4;TC-N 3 / TC-T 7 / TC-O 5 / TC-B 5 / TC-F 7 / TC-A 4 / TC-BG 5 / TC-RC 5 / TC-AU 6 / TC-NW 3 / TC-RP 5)+ 7 单测,最近一次全绿;报告见 [测试报告.md](测试报告.md)(`npm run test:doc` 生成)
- 数据表:11;E2E 用例组:11
