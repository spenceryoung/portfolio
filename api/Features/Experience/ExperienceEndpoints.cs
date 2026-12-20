using Microsoft.AspNetCore.Http.HttpResults;

namespace Portfolio.Api.Features.Experience;

public static class ExperienceEndpoints
{
	public static IEndpointRouteBuilder MapExperienceEndpoints(this IEndpointRouteBuilder app)
	{
		app.MapGet("/api/experience", GetAll);

		return app;
	}

	private static async Task<Ok<List<Role>>> GetAll(IRoleRepository roles, CancellationToken cancellationToken)
	{
		var all = await roles.GetAllAsync(cancellationToken);

		return TypedResults.Ok(all);
	}
}