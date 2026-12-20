using Microsoft.AspNetCore.Http.HttpResults;

namespace Portfolio.Api.Features.Projects;

public static class ProjectEndpoints
{
	public static IEndpointRouteBuilder MapProjectEndpoints(this IEndpointRouteBuilder app)
	{
		var group = app.MapGroup("/api/projects");

		group.MapGet("/", GetAll);
		group.MapGet("/{slug}", GetBySlug);

		return app;
	}

	private static async Task<Ok<List<Project>>> GetAll(IProjectRepository projects, CancellationToken cancellationToken)
	{
		var all = await projects.GetAllAsync(cancellationToken);

		return TypedResults.Ok(all);
	}

	private static async Task<Results<Ok<Project>, NotFound>> GetBySlug(string slug, IProjectRepository projects, CancellationToken cancellationToken)
	{
		var project = await projects.GetBySlugAsync(slug, cancellationToken);

		return project is null ? TypedResults.NotFound() : TypedResults.Ok(project);
	}
}