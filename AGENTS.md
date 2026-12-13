# OpenHuman

- 本项目是虚构的碳基智能官网与开发者平台。所有业务在浏览器内模拟，禁止接入真实推理、身份、支付或遥测服务。示例只指向 `https://api.openhuman.example/v1`。
- 模型参数仅为产品设定。评测须标记 Synthetic Benchmark，BioCore 架构图按工程类比说明，不把模拟数值表述为个人测量结果。
- OpenHuman 是公司品牌，Soma 是模型系列。API 的 openhuman-* 标识保持稳定。外部模型仅用作虚构雷达图对照，不开放真实调用。
- 全站共享同一碳基实例和本地账本。订阅、配额、推理和状态展示从同一来源派生，页面不得复制计费规则。
- 交互文案和文档同时维护简体中文和英文，视觉遵循 docs/DESIGN.md 的留白和色彩层级，图形采用原创素材。
- 使用 npm run dev 开发，npm run build 做类型检查和静态构建，npm test 运行 Playwright。验证新页面时同时检查窄屏、深色模式和静态子路径。
