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

    private static Ok<Project[]> GetAll()
    {
        return TypedResults.Ok(ProjectData.All);
    }

    private static Results<Ok<Project>, NotFound> GetBySlug(string slug)
    {
        var project = ProjectData.All.FirstOrDefault(p => p.Slug == slug);

        return project is null ? TypedResults.NotFound() : TypedResults.Ok(project);
    }
}