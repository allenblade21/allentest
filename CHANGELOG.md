# 变更日志

格式参照 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。项目尚未正式发版,下列按功能里程碑记录。

## [未发布]

### 新增
- 流水搜索/筛选:独立页 `/search`——关键词同时 LIKE 备注/商户,且命中分类名时展开该分类全部账目;类型 chips(全部/支出/收入/转账)+ 分类下拉;状态全进 URL(可回退/可分享),服务端查询,范围为全部历史(上限 200 条),带支出/收入合计行;结果复用 `TransactionList`,批量改分类/账户/日期与删除在搜索结果中同样可用;首页 hero 新增 🔍 入口;TC-S 5 例。记账 P0 块需求全部落地。
- BytePlus 云发布管线(ADR 0015,可选形态):`.github/workflows/deploy-byteplus.yml`——CI 全绿后 SSH 进 ECS 执行部署(未配 secrets 时安静跳过,可手动触发);`scripts/byteplus-setup-server.sh` Ubuntu ECS 一键配置(NodeSource 装 Node 20、systemd 常驻自启 + 每日 03:30 备份 + 每 10 分钟轮询兜底部署、sudoers 免密白名单);`scripts/auto-deploy.sh` 泛化为 macOS/Linux 通用(重启按 uname 分支,拉取/迁移/构建/回滚共用);docs/部署-BytePlus.md 全流程指南(ECS 购买、安全组只开 22、Tailscale 内网访问、Deploy Key、GitHub secrets、隐私取舍,ECS 实机待确认);ADR 索引补全 0010–0015。
- CI/CD 管线:GitHub Actions(`.github/workflows/ci.yml`)每次 push/PR 自动 lint + 构建 + 72 E2E + 7 单测,失败上传 Playwright 报告产物;MacBook 自动部署 `scripts/auto-deploy.sh`(拉取 main → npm ci → 迁移 → 构建 → 重启,构建失败回滚上一版并保持旧服务在线),由 `macos-setup-server.sh` 新增的 launchd 任务 `com.jizhangben.deploy` 每 10 分钟触发;部署.md「更新版本」改为全自动说明 + 排查条目。
- 极简需求清单(docs/极简需求清单.md):从需求文档/路线图蒸馏的一页清单,每条需求一行 + ✅/⬜/✖ 状态,README 索引置顶。
- 单机版安卓适配:补 `viewport`/`charset` meta(真机浏览器不再按桌面宽度渲染);localStorage 不可用时(部分安卓经文件管理器以 content:// 不透明来源打开会禁存储)自动降级为内存存储——页面保持完整可用并在登录页/「我的」显示琥珀提示条;冒烟新增「禁用 localStorage」模拟场景。docs/演示版.md 新增「在安卓手机上使用」:三种方式选择表(Artifact 链接 / 本地文件 file:// / Termux 三条命令静态服务,无需 proot/Node)+ 实机待确认注;部署-安卓端.md 顶部互链。
- **单机版(无后端)**:交互演示版升级为功能对齐、可日常使用的单机版(自包含单 HTML + localStorage,双击即开、离线可用)——补齐净资产总览(现金+基金构成条)、月度报告(结余/环比/Top/最大单笔/预算执行,月份切换)、异常支出检测(同 ADR 0014 规则,首页提醒条+分析页区块)、分类管理(新增/改名同步历史/删除受使用中保护)、导出 CSV(UTF-8 BOM+防公式注入,Blob 下载)、AI 问答(本地规则即时计算,不调大模型);「我的」重组为 分析与预算/数据管理 两组;旧 localStorage 数据自动迁移;冒烟链扩至全功能并浅/深主题目检。真实 OCR/AI 需服务端持有 Key,属无后端形态的固有边界,已在 docs/演示版.md 诚实说明。
- 分类/账户管理:/categories(支出/收入分组、新增带图标与类型、行内改名、删除)与 /accounts;删除受外键约束保护(使用中返回 409 并提示);改名同步全部历史记录;TC-CM 4 例。「我的·数据管理」占位全部落地。
- 导出 CSV:/api/export?type=transactions|funds——UTF-8 BOM(Excel 直接打开不乱码)、金额转元、字段转义与防公式注入;「我的·数据管理」两个下载入口;TC-EX 3 例。
- P4 AI 财务问答:/ask 页(自然语言问账本 + 快捷问题);lib/ai 只聚合汇总事实(本月收支/环比基数/Top5 分类)不外发逐笔明细;复用 OCR provider 配置(claude/byteplus),OCR_MOCK 返回确定性演示回答;系统提示严禁编造数字;TC-AI 3 例。
- P4 PWA 加主屏:app/manifest.ts(standalone/主题色/192·512 图标)+ layout 注入 manifest 与 iOS 加主屏元数据;manifest 与图标加入登录守卫公开路径(无凭证请求可达);TC-PW 3 例。安卓 Chrome「添加到主屏幕」即以独立 App 形态运行。
- Termux 部署详细文档(docs/部署-Termux.md):查证原生 Termux 构建必因缺少 @next/swc-android-arm64 失败,确立 proot-distro Ubuntu 路线;分步安装/部署/Termux:Boot 自启/备份/排查表/实机待确认清单;安卓端文档附录同步更正。
- 安卓端设置文档(docs/部署-安卓端.md):Tailscale 安装登录、访问与加主屏、日常要点与排查;附 Termux 当服务器的备选方案。
- P3 异常支出检测(ADR 0014):近 3 月基线,单笔 >3× 单笔均值、分类 >2× 月均即报(≥¥50、基线 ≥3 笔防噪音);首页 🔎 提醒条 + 分析页异常区块(标注基线值);TC-AX 4 例。P3 全部完成。
- 页面架构设计文档(docs/页面架构.md):各页面区块拆分、提醒源注册制、共享 UI 组件规划与 P3/P4 扩展位。
- P3 净资产总览 + 月度报告(ADR 0013):/networth(现金结余 + 基金最新市值 + 构成条);/report(结余、支出环比、分类 Top5、最大单笔 Top3、预算执行,月份切换);新增 TC-NW 2 例 + TC-RP 3 例。
- 测试报告自动生成:npm run test:doc 从 Playwright 结果生成 docs/测试报告.md(按功能模块汇总 + 用例明细,入库存档);新增 TC-N3 用例覆盖新版首页。
- P4 访问保护(ADR 0012):登录 + 注册(ALLOW_REGISTER=0 可关)、HttpOnly 会话(scrypt 密码、库存 sha256 token 可吊销)、Next 16 proxy.ts 中央守卫(页面 302 /login、API 401,新路由默认受保护)、「我的」显示用户名与退出登录;新表 users/sessions(迁移 0003);新增 TC-AU 测试组 6 例,E2E 默认注入固定测试会话。
- P4 部署套件(macOS 家用服务器,ADR 0011):npm run setup 一键环境搭建;scripts/macos-setup-server.sh(launchd 开机自启+崩溃拉起+每日 03:30 自动备份);npm run backup(SQLite 在线备份+OCR 原图,轮转保留 30 份);docs/部署.md 部署指南(Tailscale 内网访问、防休眠、恢复、升级)。
- P3 周期支出:登记订阅/房租等固定支出(新表 recurring,ADR 0010);/recurring 管理页;流水候选识别(近 3 个自然月同名同金额)一键采纳;「记一笔」自动入账并顺延下一期;到期前 7 天/过期首页提醒卡;新增 TC-RC 测试组 5 例。
- P3 预算体系:分类常设月度额度(新表 budgets,ADR 0009);/budget 设置页;分析页执行进度(≥80% 预警、超支标红);首页超支提醒卡;新增 TC-BG 测试组 5 例。
- P3/P4 路线图(docs/路线图.md)。
- P2 消费分析:环比(本月 vs 上月)、近 6 月支出趋势柱状、当月支出分类结构条形;入口「我的 → 消费分析」;新增 TC-A 测试组 4 例。
- 页面流程图(docs/页面流程图.svg,可导入 Figma 编辑)。
- P1 基金模块:持仓截图 OCR 批量录入、同名基金按代码归一(同日覆盖)、投资总览、基金详情(跨期涨跌幅表 + 市值走势图 + 持有期汇总)、手动记/补录/删除快照;新增 TC-F 测试组 7 例。
- 文档/记忆体系标准化:AGENTS.md 共享入口、docs/adr 决策记录、docs/STATUS 看板、docs/memory 经验库、docs/journal 复盘、CHANGELOG。
- OCR 接入 BytePlus Skylark-vision(火山引擎海外版 ModelArk),多 provider 适配,默认模型 Seed-2.0-lite。
- 流水批量修改:多选 → 改分类/账户/日期/删除,一次撤销。
- Playwright 端到端测试套件(19 例,TC-N/T/O/B)+ OCR provider 单测(7 例);测试管理入口(test / test:quick / test:list / test:report)。
- OCR 批量导入:识别 → 待确认清单(去重、存疑标记)→ 入账;商户→分类映射学习。
- 记一笔表单、编辑/删除、流水首页月度汇总与按日分组。
- 项目脚手架:Next.js + SQLite/Drizzle,7 表 schema、迁移与 seed。
- 需求文档、技术选型、测试用例、界面线框图。

### 变更
- 真实应用移植按键位置重设计:底部导航 5 槽对称(流水/基金/＋居中/分析/我的),消费分析并入 tabs 成一级页面(URL 不变);基金页操作下沉为总览卡下等宽双按钮(OCR ghost + 手动记实色);周期支出「新增」改列表前全宽虚线按钮;首页导入降 ghost。TC-N2/TC-RC1 断言随之更新,59 E2E 全绿。
- 交互演示版按键位置重设计:底部导航改 5 槽对称(＋居中,分析升为一级 tab);基金页操作从头部右上下沉为总市值卡下等宽双按钮;周期支出「新增」改列表前全宽虚线按钮;记一笔类型切换移到金额卡上方居中;首页导入按钮降为 ghost。冒烟与截图目检通过。
- 交互演示版:基金新增「📷 OCR」持仓截图模拟识别(待确认清单、无代码标疑、同代码归一同日覆盖);全页面中/EN 语言切换(登录页与「我的」均有开关,偏好独立于数据保存)。冒烟含新链路全过。
- 页面架构落地第 1 步:抽共享组件 ui/AlertStrip,首页三类提醒重构为「提醒源列表」注册制(新增提醒 = push 一项,不改布局);纯重构零行为变化,59 E2E 全绿。
- 真实应用移植简化版 UI:全局卡片由投影改为细描边扁平风(深浅色适配);首页月份切换/结余/收支合并为 hero 卡;到期与超支提醒改单行条(首项 + 剩余计数,点击直达);TC-RC2 断言随之更新。
- 交互演示版 UI 简化重构:细描边扁平卡片(去投影)、首页 hero 卡合并月份/结余/收支、提醒压成单行条(首项+计数)、二级页统一头部、支出/收入分段切换;记一笔键盘由「分」逐位输入修正为常规小数输入(含 . 键);移除顶部横幅。冒烟全过,浅/深主题截图目检通过。
- 交互演示版基金模块补齐手动录入与删除:「+ 手动记」快照表单(同代码归一、同日覆盖)、基金详情页(跨期涨跌表 + 持有期累计)、快照逐条删除(删空自动移除基金)。
- 交互演示版对齐真实应用全功能(登录注册/分析/预算/周期支出),并重做账目编辑交互:prompt 弹窗 → 底部编辑面板(改金额/分类 + 独立删除键);周期支出新增改为正式表单;演示源文件与维护约定入库(docs/demo/、docs/演示版.md)。
- README 从脚手架模板重写为项目实际说明。
- CLAUDE.md 精简为 Claude 工具说明,决策/约定迁往 AGENTS.md 与 docs/adr。

### 修复
- 批量删空后空状态分支吞掉撤销 toast(由 TC-B3 发现)。

## 里程碑对照(时间线)

详见 [`docs/journal/`](docs/journal/) 逐迭代复盘。

1. 需求与设计(需求文档 + 技术选型 + 线框图)
2. 项目脚手架
3. 记账表单 + 流水首页
4. OCR 批量导入
5. Playwright 测试套件
6. 批量修改 + 撤销
7. OCR 接入 BytePlus
8. README 重写 + 文档/记忆体系标准化
