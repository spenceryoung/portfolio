using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.Azure.Cosmos;

namespace Portfolio.Api.Features.Projects;

public static class ProjectEndpoints
{
	private static readonly PartitionKey ProjectPartition = new("project");

	public static IEndpointRouteBuilder MapProjectEndpoints(this IEndpointRouteBuilder app)
	{
		var group = app.MapGroup("/api/projects");

		group.MapGet("/", GetAll);
		group.MapGet("/{slug}", GetBySlug);

		return app;
	}

	private static async Task<Ok<List<Project>>> GetAll(Container container)
	{
		var query = new QueryDefinition("SELECT * FROM c WHERE c.type = 'project' ORDER BY c['order']");
		var options = new QueryRequestOptions { PartitionKey = ProjectPartition };

		var projects = new List<Project>();
		using var iterator = container.GetItemQueryIterator<Project>(query, requestOptions: options);

		while (iterator.HasMoreResults)
		{
			var page = await iterator.ReadNextAsync();
			projects.AddRange(page);
		}

		return TypedResults.Ok(projects);
	}

	private static async Task<Results<Ok<Project>, NotFound>> GetBySlug(string slug, Container container)
	{
		try
		{
			var response = await container.ReadItemAsync<Project>(slug, ProjectPartition);
			return TypedResults.Ok(response.Resource);
		}
		catch (CosmosException ex) when (ex.StatusCode == System.Net.HttpStatusCode.NotFound)
		{
			return TypedResults.NotFound();
		}
	}
}