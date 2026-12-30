// English content catalog for the code chapter (/code) UI literals.
// Keys are the exact Chinese source strings passed to tr() in Code*.vue and pages/code.vue; C# code stays untouched.
const uiCode: Record<string, string> = {
  '代码 · 从聚合根到端点': 'Code · From aggregate root to endpoint',
  '20 个可阅读的 C# 文件，从 Order 聚合、命令处理器、EF Core 映射到 Minimal API 端点、架构测试与 Testcontainers 集成测试。': '20 readable C# files, from the Order aggregate and command handlers to EF Core mappings, Minimal API endpoints, architecture tests and Testcontainers integration tests.',
  '代码是最终的解释': 'Code is the final word',
  '架构图可以画得很漂亮，但只有代码会真正执行。这里是一套可以直接读的 Ordering 服务：从聚合根、命令处理器、EF Core 映射，到 Minimal API 与架构测试。': 'Architecture diagrams can look beautiful, but only code actually runs. Here is an Ordering service you can read end to end: aggregate root, command handlers, EF Core mappings, Minimal API endpoints and architecture tests.',
  '20 个文件': '20 files',
  '5 个项目': '5 projects',
  '1 个聚合根': '1 aggregate root',
  '全部代码遵循同一组依赖约束，由': 'All code follows the same dependency constraints, enforced in CI by ',
  '架构测试': 'Architecture tests',
  '在 CI 中强制；完整的 C# 标准测试流程见': '. For the complete C# testing workflow, see ',
  '测试章节': 'the Testing chapter',
  '。': '.',
  '推荐阅读顺序': 'Recommended reading order',
  '从模型开始，最后看端点如何把它接起来': 'Start with the model, then see how the endpoints wire it together',
  '全部': 'All',
  '{n} 行': '{n} lines',
  '文件': 'File',
  '只读视图 · 代码经过压缩，保留关键结构': 'Read-only view · code condensed to keep the essential structure',
}

export default uiCode
