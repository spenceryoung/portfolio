using System.Net;
using Microsoft.Azure.Cosmos;
using Portfolio.Api.Data;

namespace Portfolio.Api.Features.Projects;

public class ProjectRepository(Container container) : IProjectRepository
{
	private const string Type = "project";

	public Task<List<Project>> GetAllAsync(CancellationToken cancellationToken)
	{
		return container.QueryByTypeAsync<Project>(Type, "order", cancellationToken);
	}

	public async Task<Project?> GetBySlugAsync(string slug, CancellationToken cancellationToken)
	{
		try
		{
			var response = await container.ReadItemAsync<Project>(slug, new PartitionKey(Type), cancellationToken: cancellationToken);
			return response.Resource;
		}
		catch (CosmosException ex) when (ex.StatusCode == HttpStatusCode.NotFound)
		{
			return null;
		}
	}
}