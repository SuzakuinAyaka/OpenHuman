import { models, plans, baseUrl } from '../mocks/catalog'
import { t, tr } from '../i18n'
export const topics = [
  [
    '',
    '快速开始|Quick Start',
    '选择模型，设置输入，然后在本页运行请求。首次访问会创建本地 Free 工作空间。|Choose a model, set an input and run a request on this page. Your first visit creates a local Free workspace.',
    '推荐从 **openhuman-32b** 开始。请求成功后可在控制台查看 Token 和扣费。|Start with **openhuman-32b**. Check tokens and charges in the console after a successful request.',
  ],
  [
    'authentication',
    '身份验证|Authentication',
    '在控制台生成模拟密钥。示例从 OH_KEY 读取凭据。|Create a mock key in the console. Examples read credentials from OH_KEY.',
    '使用 Authorization 请求头传递 Bearer 令牌。编辑器自动使用本地工作空间身份，无需填写真实凭据。|Pass a Bearer token in the Authorization header. The editor uses your local workspace automatically. Never enter real credentials.',
  ],
  [
    'models',
    '模型|Models',
    'GET /models 返回可用型号。所有 ID 对应同一实例的不同路由策略。|GET /models lists routing policies on one instance.',
    'Flash 适合短任务，Thinking 用于推导，Pro 增加复核，Adaptive 按难度分配预算。|Use Flash for short tasks, Thinking for derivation, Pro for review and Adaptive for dynamic allocation.',
  ],
  [
    'chat',
    '聊天补全|Chat Completions',
    'POST /chat/completions 接收 messages 数组，最后一条为用户消息。|POST /chat/completions accepts messages ending in a user turn.',
    '编辑器将前序消息作为背景。读取 choices[0].message.content 获取结果。|The editor treats earlier turns as background. Read choices[0].message.content for the result.',
  ],
  [
    'responses',
    '响应接口|Responses',
    'POST /responses 接收字符串 input，返回 output_text 和 usage。|POST /responses takes a string input and returns output_text and usage.',
    '可设置 nutrition_budget 限制单请求饭票，超出时返回 402。biological_state 表示调用时状态。|Set nutrition_budget to cap ticket spending. Exceeding the cap returns 402. biological_state reports runtime status.',
  ],
  [
    'streaming',
    '流式输出|Streaming',
    '设置 stream 为 true 查看文本分段到达。|Set stream to true to see incremental text.',
    '协议示意为 text/event-stream。编辑器在本地逐段渲染，最终显示合并结果，停止请求不计费。|The example protocol is text/event-stream. The editor renders local chunks, then the merged response. Stopped requests are free.',
  ],
  [
    'functions',
    '函数调用|Function Calling',
    'external_tools 为 true 时按任务领域模拟选择工具。|Enable external_tools to simulate tool selection by domain.',
    '数学任务可路由到 SymPy，工程任务路由到 Git。命中记忆时可能跳过检索。响应的 usage.tools 记录选择。|Math can route to SymPy and engineering to Git. Memory hits may skip retrieval. See usage.tools.',
  ],
  [
    'sdk',
    '智能体 SDK|Agent SDK',
    '在请求体中指定 agent，将任务交给领域工作流。SDK 仅为概念接口。|Specify agent to select a specialist workflow. The SDK is conceptual.',
    'Free 允许 Code 和 Math。Orchestrator 按顺序协调子任务，不会启动其他实例。|Free includes Code and Math. Orchestrator coordinates tasks sequentially on one instance.',
  ],
  [
    'reasoning',
    '推理预算|Reasoning Effort',
    'reasoning_effort 支持 low、medium、high、extra_high。|reasoning_effort accepts low, medium, high and extra_high.',
    '预算系数依次为 0.55、1、1.6 和 2.5。延迟超过 350 模拟秒触发超时。|Budget multipliers are 0.55, 1, 1.6 and 2.5. Timeout occurs above 350 simulated seconds.',
  ],
  [
    'context',
    '上下文管理|Context Management',
    '输入和最大输出预留的总和须在模型窗口以内。|Input plus reserved output must fit the model window.',
    'attention_priority 可选 task、interest、goal、recall。编辑器每次独立请求，Playground 可保留会话。|attention_priority accepts task, interest, goal or recall. Editor requests are independent. Playground can retain turns.',
  ],
  [
    'limits',
    '速率限制|Rate Limits',
    '单实例并发上限为 1，同浏览器其他标签页占用时返回 409。|Concurrency is one. Another active tab returns 409.',
    '每日额度在 UTC+8 零点重置。00:00–08:00 进入睡眠维护。|Daily quotas reset at midnight UTC+8. Sleep maintenance runs from 00:00 to 08:00.',
  ],
  [
    'errors',
    '错误码|Error Codes',
    '失败的请求不计入额度。请先检查实例状态和账户权限。|Failed calls do not count toward quotas. Check instance status and plan first.',
    '余额不足时充值，超时时降低预算，上下文溢出时缩短输入。维护结束后重试。|Top up a low balance, lower effort on timeout or shorten overflowing input. Retry after maintenance.',
  ],
  [
    'pricing',
    '计费|Pricing',
    '费用按输入和实际输出的估算 Token 数计算。按量费用与月费分开。|Charges use estimated input and actual output tokens. Metered charges are separate from monthly fees.',
    '费用 = Token 总数 ÷ 1000 × 型号单价 × 预算系数。外部调用加收 0.05 饭票。Adaptive 另按难度调整。|Cost = tokens ÷ 1000 × rate × budget factor. External calls add 0.05 tickets. Adaptive adjusts by difficulty.',
  ],
  [
    'compatibility',
    'OpenAI 兼容性|OpenAI Compatibility',
    '示例沿用 OpenAI 风格的路径和字段。仅演示文本请求，不提供网络服务。|Examples use OpenAI-style paths and fields. Text requests only. There is no network service.',
    '扩展字段包括 nutrition_budget、attention_priority、external_tools 和 biological_state。第三方 SDK 可能需要通过 extra_body 发送自定义字段。|Extensions include nutrition_budget, attention_priority, external_tools and biological_state. Third-party SDKs may need extra_body for custom fields.',
  ],
]
export const errors = [
  '402 INSUFFICIENT_NUTRITION_BALANCE',
  '403 PLAN_RESTRICTED',
  '408 BIOLOGICAL_RESPONSE_TIMEOUT',
  '409 INSTANCE_BUSY',
  '429 COGNITIVE_QUOTA_EXCEEDED',
  '503 SLEEP_MAINTENANCE',
  '503 INSTANCE_OFFLINE',
  '507 CONTEXT_CAPACITY_EXCEEDED',
]
export function markdown(topic: string[]) {
  const id = topic[0]
  const extra =
    id === 'errors'
      ? errors
      : id === 'models'
        ? models.map((m) => m.id + ' — ' + m.context + 'K')
        : id === 'pricing'
          ? models.map((m) => m.id + ' — ' + m.cost + ' / 1K')
          : id === 'limits'
            ? plans.map((p) => p.name + ' — ' + p.daily)
            : []
  return [
    tr(topic[2]),
    '## ' + t('使用说明', 'Usage'),
    tr(topic[3]),
    ...extra.map((x) => '- ' + x),
    '',
    '**Base URL**　' + String.fromCharCode(96) + baseUrl + String.fromCharCode(96),
  ].join('\n\n')
}
