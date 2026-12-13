export const advice = {
  Balanced: [
    '通用任务|General work',
    '把项目周报整理成决策清单。先提取已确认事项，再将证据不足的判断单独列出。|Turn a weekly update into a decision log. Separate confirmed decisions from claims that need evidence.',
    '从中等预算开始，跨领域任务按阶段提交。|Start at medium effort and split cross-domain tasks into stages.',
  ],
  Flash: [
    '低延迟路径|Fast path',
    '给一批短消息标注主题，或从会议纪要里提取负责人。输入越明确，越容易一次完成。|Tag short messages or extract owners from meeting notes. Clear inputs improve first-pass completion.',
    '指定输出格式，减少背景资料。涉及多步验证时改用 Thinking。|Specify the format and trim background material. Switch to Thinking for multi-step checks.',
  ],
  Thinking: [
    '多步推导|Multi-step reasoning',
    '追踪一次异步请求覆盖旧数据的原因。先建立事件顺序，再构造最小复现和回归用例。|Trace an asynchronous overwrite. Reconstruct event order, then design a minimal reproduction and regression test.',
    '提供约束和失败样例，保留一组独立测试核对结论。|Include constraints and a failing case. Reserve an independent check for the conclusion.',
  ],
  Pro: [
    '多阶段复核|Staged review',
    '审阅一次跨服务迁移。分别推演正常路径、部分失败与回滚，再核对每一步的验收条件。|Review a service migration. Walk through success, partial failure and rollback, then check each acceptance criterion.',
    '适合错误成本高的任务。简单问题请设置停止条件，避免复核过程比实现更长。|Use it when mistakes are costly. Set a stopping rule before review takes longer than implementation.',
  ],
  Adaptive: [
    '动态预算|Dynamic budget',
    '处理难度不一的工单。明确的配置问题走短路径，证据矛盾的故障报告进入复核。|Handle a mixed support queue. Simple settings questions take the short path. Contradictory incident reports get extra review.',
    '给出升级条件，例如证据冲突时优先复核。路由仍处于实验阶段。|Define escalation conditions such as conflicting evidence. Routing is experimental.',
  ],
}
export const useCases = [
  [
    '一个能复现问题的最小工程、报错和预期行为。|A minimal reproduction, the error and expected behavior.',
    '先验证回归用例，再检查改动是否保持原有接口。|Verify the regression test first, then check interface compatibility.',
  ],
  [
    '终端类型、当前目录以及完整错误信息。|The shell, working directory and full error message.',
    '先进行只读诊断，区分命令语法、权限和环境差异。|Start with read-only diagnostics to distinguish syntax, permissions and environment.',
  ],
  [
    '具体研究问题、资料范围与结论使用场景。|A research question, source boundaries and intended use.',
    '在同一标准下比较证据，单列未验证的假设。|Compare evidence using consistent criteria and isolate unverified assumptions.',
  ],
  [
    '题目、定义域、已知条件以及尝试过的步骤。|The problem, domain, assumptions and prior attempts.',
    '检查推导中的每个等价变换，再用边界值复核。|Check equivalence at each step, then verify boundary values.',
  ],
  [
    '差异文件、受影响的接口和已有测试结果。|The diff, affected interfaces and existing test results.',
    '按影响排序，要求每个问题附上触发条件和复现方式。|Sort by impact. Require a trigger and a reproduction for each finding.',
  ],
  [
    '目标受众、关键操作、设备宽度与品牌约束。|Audience, primary action, device widths and brand constraints.',
    '逐一检查空状态、错误恢复、键盘导航和小屏布局。|Check empty states, error recovery, keyboard navigation and small screens.',
  ],
  [
    '最终交付目标、子任务依赖和允许使用的工具。|Deliverable, dependencies and permitted tools.',
    '为每次交接定义输入、输出和停止条件，最后独立验收。|Define inputs, outputs and stopping criteria for each handoff, then verify independently.',
  ],
  [
    '作品名称、版本、当前进度与可接受的剧透级别。|Title, version, current progress and spoiler tolerance.',
    '区分官方设定与社区解释，隐藏尚未到达的分支。|Separate canon from community interpretation and hide unreached branches.',
  ],
]
