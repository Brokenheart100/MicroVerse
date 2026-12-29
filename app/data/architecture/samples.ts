import { efOrderRepositorySourceFile } from '../code/files/ef-order-repository'
import { iOrderRepositorySourceFile } from '../code/files/i-order-repository'

export const compositionRootSample = `// Nexus.Ordering.Api/Program.cs — 整个系统唯一"知道一切"的地方
var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();                    // Aspire：OTel、健康检查、弹性
builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();

builder.Services
    .AddOrderingApplication()                    // Handler、校验器、端口
    .AddOrderingInfrastructure(builder.Configuration); // EF Core、仓储、Outbox

builder.Host.UseWolverine(opts =>
{
    opts.Discovery.IncludeAssembly(typeof(PlaceOrderHandler).Assembly);
    opts.UseFluentValidation();                  // 自动发现 validator
    opts.Policies.AddMiddleware<UnitOfWorkMiddleware>(chain =>
        chain.MessageType.CanBeCastTo<ICommand>()); // 只包裹命令
});

builder.Services.AddAuthentication().AddJwtBearer();
builder.Services.AddAuthorizationBuilder()
    .AddPolicy("orders:write", p => p.RequireClaim("scope", "orders.write"))
    .AddPolicy("orders:read", p => p.RequireClaim("scope", "orders.read"));

var app = builder.Build();

app.UseExceptionHandler();
app.UseAuthentication();
app.UseAuthorization();

app.MapOrderEndpoints();
app.MapDefaultEndpoints();

app.Run();

// WebApplicationFactory<Program> 需要可见的入口类型。
public partial class Program { }`

// 端口与适配器直接拼装规范源码，避免架构章再维护第二份 IOrderRepository / EfOrderRepository。
export const portSample = [
  `// ${iOrderRepositorySourceFile.path} — 端口由内层定义`,
  iOrderRepositorySourceFile.code,
  '',
  `// ${efOrderRepositorySourceFile.path} — 适配器由外层实现`,
  efOrderRepositorySourceFile.code,
].join('\n')

export const architectureTestSample = `// tests/Nexus.Architecture.Tests/DependencyTests.cs
public sealed class DependencyTests
{
    private static readonly Assembly Domain = typeof(Order).Assembly;
    private static readonly Assembly Application = typeof(PlaceOrderHandler).Assembly;

    [Fact]
    public void Domain_must_not_reference_any_technology()
    {
        var result = Types.InAssembly(Domain)
            .ShouldNot()
            .HaveDependencyOnAny(
                "Microsoft.EntityFrameworkCore",
                "Microsoft.AspNetCore",
                "MassTransit",
                "Wolverine",
                "System.Net.Http")
            .GetResult();

        result.IsSuccessful.ShouldBeTrue(
            "Domain 只能依赖 BCL，违规类型：" + string.Join(", ", result.FailingTypeNames ?? []));
    }

    [Fact]
    public void Application_must_not_reference_infrastructure()
    {
        Types.InAssembly(Application)
            .ShouldNot()
            .HaveDependencyOn("Nexus.Ordering.Infrastructure")
            .GetResult()
            .IsSuccessful.ShouldBeTrue("用例只能依赖端口，不能依赖适配器。");
    }
}`
