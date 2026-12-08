namespace Portfolio.Api.Features.Experience;

public record Role(
	string Id,
	string Title,
	string Organization,
	string Location,
	bool Remote,
	string Start,
	string End,
	string[] Highlights,
	string[] Tech,
	string[]? ProjectSlugs = null);