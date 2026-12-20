namespace Portfolio.Api.Features.Skills;

public interface ISkillRepository
{
	Task<List<Skill>> GetAllAsync(CancellationToken cancellationToken);
}