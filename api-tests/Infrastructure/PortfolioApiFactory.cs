using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Portfolio.Api.Features.Experience;
using Portfolio.Api.Features.Projects;
using Portfolio.Api.Features.Skills;
using Portfolio.Api.Tests.Infrastructure.Fakes;

namespace Portfolio.Api.Tests.Infrastructure;
public class PortfolioApiFactory : WebApplicationFactory<Program>
{
	public FakeProjectRepository Projects { get; } = new();

	public FakeRoleRepository Roles { get; } = new();

	public FakeSkillRepository Skills { get; } = new();

	protected override void ConfigureWebHost(IWebHostBuilder builder)
	{
		builder.UseEnvironment("Testing");

		builder.ConfigureTestServices(services =>
		{
			services.RemoveAll<IProjectRepository>();
			services.AddSingleton<IProjectRepository>(Projects);

			services.RemoveAll<IRoleRepository>();
			services.AddSingleton<IRoleRepository>(Roles);

			services.RemoveAll<ISkillRepository>();
			services.AddSingleton<ISkillRepository>(Skills);
		});
	}
}