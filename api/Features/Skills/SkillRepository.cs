using Microsoft.Azure.Cosmos;
using Portfolio.Api.Data;

namespace Portfolio.Api.Features.Skills;

public class SkillRepository(Container container) : ISkillRepository
{
	private const string Type = "skill";

	public Task<List<Skill>> GetAllAsync(CancellationToken cancellationToken)
	{
		return container.QueryByTypeAsync<Skill>(Type, cancellationToken: cancellationToken);
	}
}