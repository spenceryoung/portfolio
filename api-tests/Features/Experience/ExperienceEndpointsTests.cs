using System.Net;
using System.Net.Http.Json;
using Portfolio.Api.Features.Experience;
using Portfolio.Api.Tests.Infrastructure;

namespace Portfolio.Api.Tests.Features.Experience;

public class ExperienceEndpointsTests : IDisposable
{
	private readonly PortfolioApiFactory _factory = new();
	private readonly HttpClient _client;

	public ExperienceEndpointsTests()
	{
		_client = _factory.CreateClient();
	}

	public void Dispose()
	{
		_client.Dispose();
		_factory.Dispose();
	}

	[Fact]
	public async Task GetAll_ReturnsRolesInRepositoryOrder()
	{
		_factory.Roles.Roles.Add(new Role("current-role", "Software Engineer", "Acme", "Remote", true, "2017", "2026", ["Built things."], ["C#"]));
		_factory.Roles.Roles.Add(new Role("first-role", "Junior Developer", "Startup", "Boulder, CO", false, "2014", "2015", ["Learned things."], ["VB.NET"]));

		var response = await _client.GetAsync("/api/experience");

		Assert.Equal(HttpStatusCode.OK, response.StatusCode);
		var roles = await response.Content.ReadFromJsonAsync<List<Role>>();
		Assert.NotNull(roles);
		Assert.Equal(["current-role", "first-role"], roles.Select(r => r.Id));
	}

	[Fact]
	public async Task GetAll_ReturnsEmptyList_WhenThereAreNoRoles()
	{
		var response = await _client.GetAsync("/api/experience");

		Assert.Equal(HttpStatusCode.OK, response.StatusCode);
		var roles = await response.Content.ReadFromJsonAsync<List<Role>>();
		Assert.Empty(roles!);
	}
}