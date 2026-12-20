using System.Net;
using System.Net.Http.Json;
using Portfolio.Api.Features.Skills;
using Portfolio.Api.Tests.Infrastructure;

namespace Portfolio.Api.Tests.Features.Skills;

public class SkillEndpointsTests : IDisposable
{
	private readonly PortfolioApiFactory _factory = new();
	private readonly HttpClient _client;

	public SkillEndpointsTests()
	{
		_client = _factory.CreateClient();
	}

	public void Dispose()
	{
		_client.Dispose();
		_factory.Dispose();
	}

	[Fact]
	public async Task GetAll_ReturnsSkillsWithPositionsAndConnections()
	{
		_factory.Skills.Skills.Add(new Skill("react", "React", "Front end", 300, 150, ["C#"]));

		var response = await _client.GetAsync("/api/skills");

		Assert.Equal(HttpStatusCode.OK, response.StatusCode);
		var skills = await response.Content.ReadFromJsonAsync<List<Skill>>();
		var skill = Assert.Single(skills!);
		Assert.Equal((300, 150), (skill.X, skill.Y));
		Assert.Equal(["C#"], skill.ConnectsTo!);
	}

	[Fact]
	public async Task GetAll_LeavesOutConnectsTo_WhenItIsNull()
	{
		_factory.Skills.Skills.Add(new Skill("devops", "DevOps", "Tools", 540, 55));

		var json = await _client.GetStringAsync("/api/skills");

		Assert.DoesNotContain("connectsTo", json);
	}
}