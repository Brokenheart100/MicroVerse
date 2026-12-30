import type { Pitfall } from './types'

/** Six ways SOLID gets misread in code review, and the move that fixes each one. */
export const pitfalls: Pitfall[] = [
  {
    id: "interface-for-everything",
    index: "01",
    icon: "i-lucide-copy",
    title: "给每个类都造一个接口",
    misreading: "面向接口编程 = 每个类都必须配一个 IXxx 接口，否则就不算解耦。",
    symptom: "Order、OrderLine 这类只有一种实现的领域对象也冒出 IOrder、IOrderLine；接口与实现逐行镜像，改一个方法要改两处，读代码还要来回跳转。",
    prescription: "只为「会被替换、会被 fake、跨边界」的依赖定义端口：仓储、时钟、支付、读连接。领域内部的具体类直接依赖具体类——它们稳定、内聚，也不会有人拿另一个 Order 来替换。",
    link: {
      label: "架构 · 依赖倒置的边界",
      to: "/architecture",
    },
  },
  {
    id: "srp-one-method",
    index: "02",
    icon: "i-lucide-scissors",
    title: "SRP = 一个方法只做一件事",
    misreading: "单一职责就是每个方法只做一步，于是一个用例被拆成十几个只有一两行的方法。",
    symptom: "Order 被拆成 OrderValidator、OrderCalculator、OrderSaver，不变式散落三处；每次状态变更都要跨三个类核对，聚合根成了空壳。",
    prescription: "职责的单位是「变化理由」，不是代码行数或方法粒度。Order 只守聚合不变式，读模型、持久化、通知因为不同原因变化，才应该分出去。",
    link: {
      label: "DDD · 聚合与不变式",
      to: "/ddd",
    },
  },
  {
    id: "ocp-predict-everything",
    index: "03",
    icon: "i-lucide-telescope",
    title: "OCP = 预测所有未来变化",
    misreading: "提前为所有可能的变化预留扩展点：支付、折扣、税率、消息渠道统统抽象成策略与插件。",
    symptom: "代码里出现大量只有一个实现的策略和永远为空的扩展钩子；一个简单需求要穿过三层工厂，抽象本身成了最大的维护成本。",
    prescription: "开闭针对已经出现或已确定的变化方向：先写具体实现，等第二个变体真正到来，再提炼端口并隔离变化。第一次做对，第二次抽象。",
    link: {
      label: "技术栈 · 被拒绝的选择",
      to: "/stack",
    },
  },
  {
    id: "lsp-inheritance-reuse",
    index: "04",
    icon: "i-lucide-git-branch",
    title: "LSP = 用继承复用代码",
    misreading: "只要 IS-A 说得通、能少写重复代码，就可以继承；子类可以按自己的情况改写父类行为。",
    symptom: "RefundOnlyGateway 继承 StripeGateway 后把 CaptureAsync 改成抛 NotSupportedException；调用方只好按运行时类型分支，父类的承诺名存实亡。",
    prescription: "先看行为契约能否被完整替换：同样的前置条件、结果语义与失败方式。复用逻辑用组合；能力不完整的对象不要声明完整接口，拆成更小的端口或显式能力。",
    link: {
      label: "测试 · 契约与 fake 边界",
      to: "/testing",
    },
  },
  {
    id: "isp-combinatorial",
    index: "05",
    icon: "i-lucide-grid-2x2",
    title: "ISP = 接口拆得越碎越好",
    misreading: "接口隔离就是每个方法一个接口，拆得越细、越小，就越符合原则。",
    symptom: "IOrderReader、IOrderWriter、IOrderAdder、IOrderRemover 满天飞；调用方为完成一次操作要注入四五个接口，测试 fake 的数量反而暴涨。",
    prescription: "按调用方的使用方式分组，而不是按方法切碎：IOrderRepository、ICatalogSnapshotReader、IIdempotencyStore 各自是一组内聚能力；只暴露调用方真正用到的东西。",
    link: {
      label: "整洁架构 · 端口与适配器",
      to: "/architecture",
    },
  },
  {
    id: "dip-service-locator",
    index: "06",
    icon: "i-lucide-ghost",
    title: "DIP = 用 Service Locator 伪装",
    misreading: "只要不直接 new，改成从容器或静态 ServiceProvider 里解析，就算依赖倒置。",
    symptom: "类里出现 ServiceLocator.Resolve<IPaymentGateway>()：构造函数的依赖清单看不见，测试必须启动整个容器，缺少注册要到运行时才炸。",
    prescription: "依赖通过构造函数显式注入，由组合根绑定：Application 定义端口，Infrastructure 实现，Program.cs 决定用谁。类只依赖抽象，同时让人一眼看出它需要什么。",
    link: {
      label: "技术栈 · 硬规则",
      to: "/stack",
    },
  },
]
