namespace Portfolio.Api.Features.Projects;

public interface IProjectRepository
{
	Task<List<Project>> GetAllAsync(CancellationToken cancellationToken);

	Task<Project?> GetBySlugAsync(string slug, CancellationToken cancellationToken);
}