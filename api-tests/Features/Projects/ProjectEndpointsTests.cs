using System.Net;
using System.Net.Http.Json;
using Portfolio.Api.Features.Projects;
using Portfolio.Api.Tests.Infrastructure;

namespace Portfolio.Api.Tests.Features.Projects;

public class ProjectEndpointsTests : IDisposable
{
	private readonly PortfolioApiFactory _factory = new();
	private readonly HttpClient _client;

	public ProjectEndpointsTests()
	{
		_client = _factory.CreateClient();
	}

	public void Dispose()
	{
		_client.Dispose();
		_factory.Dispose();
	}

	[Fact]
	public async Task GetAll_ReturnsProjectsInRepositoryOrder()
	{
		_factory.Projects.Projects.Add(new Project("feature-flags", "Feature Flags", "Toggle features without a deploy.", "Sole developer", ["C#"]));
		_factory.Projects.Projects.Add(new Project("change-management", "Change Management", "Track change requests.", "Developer", ["C#", "Razor Pages"]));

		var response = await _client.GetAsync("/api/projects");

		Assert.Equal(HttpStatusCode.OK, response.StatusCode);
		var projects = await response.Content.ReadFromJsonAsync<List<Project>>();
		Assert.NotNull(projects);
		Assert.Equal(["feature-flags", "change-management"], projects.Select(p => p.Slug));
	}

	[Fact]
	public async Task GetBySlug_ReturnsProject_WhenItExists()
	{
		_factory.Projects.Projects.Add(new Project("feature-flags", "Feature Flags", "Toggle features without a deploy.", "Sole developer", ["C#"]));

		var response = await _client.GetAsync("/api/projects/feature-flags");

		Assert.Equal(HttpStatusCode.OK, response.StatusCode);
		var project = await response.Content.ReadFromJsonAsync<Project>();
		Assert.Equal("Feature Flags", project?.Title);
	}

	[Fact]
	public async Task GetBySlug_Returns404_WhenMissing()
	{
		var response = await _client.GetAsync("/api/projects/does-not-exist");

		Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
	}

	[Fact]
	public async Task GetBySlug_LeavesOutNullFields()
	{
		_factory.Projects.Projects.Add(new Project("feature-flags", "Feature Flags", "Toggle features without a deploy.", "Sole developer", ["C#"]));

		var json = await _client.GetStringAsync("/api/projects/feature-flags");

		Assert.DoesNotContain("liveUrl", json);
		Assert.DoesNotContain("caseStudy", json);
	}
}