using Portfolio.Api.Features.Experience;

namespace Portfolio.Api.Tests.Infrastructure.Fakes;

public class FakeRoleRepository : IRoleRepository
{
	public List<Role> Roles { get; } = [];

	public Task<List<Role>> GetAllAsync(CancellationToken cancellationToken)
	{
		return Task.FromResult(Roles.ToList());
	}
}