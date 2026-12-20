using Microsoft.AspNetCore.Http.HttpResults;

namespace Portfolio.Api.Features.Skills;

public static class SkillEndpoints
{
	public static IEndpointRouteBuilder MapSkillEndpoints(this IEndpointRouteBuilder app)
	{
		app.MapGet("/api/skills", GetAll);

		return app;
	}

	private static async Task<Ok<List<Skill>>> GetAll(ISkillRepository skills, CancellationToken cancellationToken)
	{
		var all = await skills.GetAllAsync(cancellationToken);

		return TypedResults.Ok(all);
	}
}