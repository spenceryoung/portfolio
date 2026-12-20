using Portfolio.Api.Features.Projects;

namespace Portfolio.Api.Tests.Infrastructure.Fakes;

public class FakeProjectRepository : IProjectRepository
{
	public List<Project> Projects { get; } = [];

	public Task<List<Project>> GetAllAsync(CancellationToken cancellationToken)
	{
		return Task.FromResult(Projects.ToList());
	}

	public Task<Project?> GetBySlugAsync(string slug, CancellationToken cancellationToken)
	{
		return Task.FromResult(Projects.FirstOrDefault(p => p.Slug == slug));
	}
}