namespace Portfolio.Api.Features.Skills;

public record Skill(
	string Id,
	string Name,
	string Group,
	int X,
	int Y,
	string[]? ConnectsTo = null);