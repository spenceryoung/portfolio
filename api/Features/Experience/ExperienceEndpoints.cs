using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.Azure.Cosmos;

namespace Portfolio.Api.Features.Experience;

public static class ExperienceEndpoints
{
	private static readonly PartitionKey RolePartition = new("role");

	public static IEndpointRouteBuilder MapExperienceEndpoints(this IEndpointRouteBuilder app)
	{
		app.MapGet("/api/experience", GetAll);

		return app;
	}

	private static async Task<Ok<List<Role>>> GetAll(Container container)
	{
		var query = new QueryDefinition("SELECT * FROM c WHERE c.type = 'role' ORDER BY c['order']");
		var options = new QueryRequestOptions { PartitionKey = RolePartition };

		var roles = new List<Role>();
		using var iterator = container.GetItemQueryIterator<Role>(query, requestOptions: options);

		while (iterator.HasMoreResults)
		{
			var page = await iterator.ReadNextAsync();
			roles.AddRange(page);
		}

		return TypedResults.Ok(roles);
	}
}