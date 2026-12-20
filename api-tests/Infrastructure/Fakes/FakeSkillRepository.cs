using Portfolio.Api.Features.Skills;

namespace Portfolio.Api.Tests.Infrastructure.Fakes;

public class FakeSkillRepository : ISkillRepository
{
	public List<Skill> Skills { get; } = [];

	public Task<List<Skill>> GetAllAsync(CancellationToken cancellationToken)
	{
		return Task.FromResult(Skills.ToList());
	}
}