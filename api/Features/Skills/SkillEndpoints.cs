using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.Azure.Cosmos;

namespace Portfolio.Api.Features.Skills;

public static class SkillEndpoints
{
	private static readonly PartitionKey SkillPartition = new("skill");

	public static IEndpointRouteBuilder MapSkillEndpoints(this IEndpointRouteBuilder app)
	{
		app.MapGet("/api/skills", GetAll);

		return app;
	}

	private static async Task<Ok<List<Skill>>> GetAll(Container container)
	{
		var query = new QueryDefinition("SELECT * FROM c WHERE c.type = 'skill'");
		var options = new QueryRequestOptions { PartitionKey = SkillPartition };

		var skills = new List<Skill>();
		using var iterator = container.GetItemQueryIterator<Skill>(query, requestOptions: options);

		while (iterator.HasMoreResults)
		{
			var page = await iterator.ReadNextAsync();
			skills.AddRange(page);
		}

		return TypedResults.Ok(skills);
	}
}