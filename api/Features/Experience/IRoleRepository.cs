namespace Portfolio.Api.Features.Experience;

public interface IRoleRepository
{
	Task<List<Role>> GetAllAsync(CancellationToken cancellationToken);
}