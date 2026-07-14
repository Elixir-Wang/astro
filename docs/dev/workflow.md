# 开发工作流

> 层级：L2  
> 父级文档：`AGENTS.md`  
> 维护者与个人 IP：Jason Wang

## 本地开发

从 `app/` 目录启动：

```powershell
npm run dev
```

使用 Vite 输出的本地地址访问应用。涉及前端交互、PDF、图表或分享图的改动，应尽量在浏览器中验收。

## 验证命令

```powershell
cd app
npm run lint
npm run test
npm run build
```

定向测试示例：

```powershell
npm run test -- true-solar-time
npm run test -- retrieve
```

## 文档检查

完成有意义的改动前，检查是否需要同步更新：

- `README.md`
- `app/README.md`
- `AGENTS.md`
- `app/AGENTS.md`
- `docs/dev/progress.md`
- `docs/dev/project-map.md`
- `docs/dev/decisions.md`
- `docs/dev/workflow.md`

然后查看状态：

```powershell
git diff --stat
git status --short --branch
```

## PDF 验收流程

PDF 相关改动建议检查：

- 命盘解读 PDF：正文是否可读，标题层级是否清晰。
- 年度运势 PDF：长文分页是否自然。
- 双人合盘 PDF：报告内容是否完整。
- 人生 K 线 PDF：图表是否完整，没有裁切或压缩过度。

## 发布前建议

发布或交付前建议至少运行：

```powershell
cd app
npm run build
```

如改动涉及计算逻辑，再运行相关测试或全量测试。

## 对外口径

文档、产品介绍、演示说明和个人 IP 统一使用 **Jason Wang**。除第三方依赖署名和许可证声明外，不使用旧作者或旧品牌作为项目主体。

[PROTOCOL] 当命令、验证方式、发布流程或文档规则变化时，更新本文件。
