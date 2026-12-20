using Microsoft.Azure.Cosmos;
using Portfolio.Api.Data;

namespace Portfolio.Api.Features.Experience;

public class RoleRepository(Container container) : IRoleRepository
{
	private const string Type = "role";

	public Task<List<Role>> GetAllAsync(CancellationToken cancellationToken)
	{
		return container.QueryByTypeAsync<Role>(Type, "order", cancellationToken);
	}
}