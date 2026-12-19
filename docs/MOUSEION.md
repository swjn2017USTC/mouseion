# Mouseion 使用手册

[双语网站](https://swjn2017ustc.github.io/mouseion/) · [中文编辑室](https://mouseion-studio.as-folio.workers.dev/) · [发布记录](https://github.com/swjn2017USTC/mouseion/actions/workflows/deploy.yml)

## 第一次写作

1. 进入编辑室，用站主 GitHub 账号登录。选择「内容 → 长文 → 新建中文」。也可以在模板库选一篇长文，选择「使用模板」。
2. 填写标题、摘要和正文。可视化模式适合日常写作，Markdown 适合调整公式、脚注、表格和 Mermaid 图表。「图片」可上传插图或指定封面。媒体库使用压缩后的图片，原图请单独保留。
3. 自动保存成功后会显示版本号。另一台设备先刷新列表再打开同一条内容。若提示版本冲突，先下载当前稿件，再核对另一版。「历史版本」允许恢复旧内容并另存一版。
4. 在电脑预览与手机预览中核对排版。确认演示标记、分类、标签、系列及顺序。首页精选和文章列表置顶分别设置。
5. 点击「立即发布」，或在预约时间中选择当前设备时区的未来时间。定时任务使用预约时选中的版本。继续编辑不会自动换稿，需要取消后重新预约。发布记录支持改期、取消及失败重试。
6. 在发布记录中检查是否已上线。到点后才会向公开仓库提交，读者打开网站还需等待构建。即使构建失败，已提交的内容在 GitHub 上仍然公开。撤回会移除当前站点中的文章，不能抹去提交历史和外部缓存。

## 维护双语与各栏目

- 在内容列表点击「英文版」或「中文版」，用另一种语言填写同一条目。翻译由站主提供。只发布一种语言也能阅读。已发布的两个版本会互相链接。
- 「关于」的标题和摘要用于首页个人介绍。「站点」的标题用于站名，摘要用于副标题，正文用作页尾简介。导航填写英文栏目键，以半角逗号分隔，例如 `writing,research,projects,notes,reading,about`。中英文分别设置。
- 研究、论文、项目、书目和短记可以新增多条。论文可用署名栏记录作者，摘要栏记录刊名和年份，外部链接填写 DOI 或期刊网址。简历和关于各语言各一页。
- 首发使用林知远等虚构示例。要替换已有示例，编辑后选择「转为正式内容」，再发布。清除前检查「示例管理」中的清单并导出当前版本。只清除仍标为演示的公开条目，草稿及模板库保留。批量清除需要重新部署。
- 请勿在稿件中放置密钥、待保密的个人信息或未获授权的资料。网站构建只读取 `src/press/catalog.json` 和 `press-public` 的已发布数据。旧版素材保留在仓库里供参考，旧的草稿标记不提供保密功能。

## 本地与上线维护

- 本地前台使用 Node 24、Corepack、Yarn 4。依次运行 `yarn install --immutable`、`yarn build`、`yarn preview`。打开输出地址下的 `/mouseion/`。
- `yarn studio:dev` 启动本机演练环境，只绑定 127.0.0.1。练习发布写入本地 D1，不访问生产数据库。请勿将本地端口映射到公网。开发模式无需登录。正式 Worker 不设置 `DEV_LOCAL`。
- 正式配置使用被 Git 忽略的 `.wrangler-live.json`。由 `wrangler.jsonc` 复制后替换 D1 和 KV 标识，检查 `OWNER`、`SITE`、`REPO`。先执行 `yarn wrangler d1 execute mouseion-studio --config .wrangler-live.json --remote --file studio/schema.sql` 初始化表，再运行 `yarn studio:deploy`。更新后台代码需要另行部署 Worker。
- 私有 GitHub App 只安装到 mouseion，内容读写用于发布，Actions 读写用于核对及重试。登录回调为编辑室地址下的 `/callback`。通过 Workers Secrets 管理 `APP_ID`、`APP_KEY`、`CLIENT_ID`、`CLIENT_SECRET`。注册脚本 `node scripts/register-app.mjs https://mouseion-studio.as-folio.workers.dev` 只供首次注册使用。禁止把密钥放入仓库或截图。
- 检查 `yarn test:types`、`yarn lint:ci`、`yarn test`、`yarn build`、`yarn test:e2e`、`yarn test:studio`。最后一项用临时数据库和 8789 端口演练发布与编辑器切换，需要预先安装 Chromium（`yarn playwright install chromium`）。Pages 使用 GitHub Actions。部署前核对 `/mouseion/` 子路径和产物中的 `revision.json`。发布异常时先查 Actions 的失败步骤，再重试。若主分支已变更，刷新工作台后重新核对。
- 「示例管理」支持导出公开目录和上一次发布前的目录。目录不含私稿和媒体字节。完整备份须另存 D1 导出、KV 原始对象与 Git 仓库，妥善保护这些文件。回退公开站时从上次正常提交恢复 `src/press/catalog.json` 及 `press-public/media`，检查后新建回退提交，避免覆盖其他工作。私稿可在「历史版本」恢复。
- 在 Cloudflare 面板监测 Workers、D1 和 KV 使用量，尤其关注多图和定时任务。若保存或发布失败，先下载稿件，保留原图并检查配额。没有配置自动付费升级。
