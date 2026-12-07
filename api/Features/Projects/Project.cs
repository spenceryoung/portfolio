namespace Portfolio.Api.Features.Projects;

public record Project(
    string Slug,
    string Title,
    string Summary,
    string Role,
    string[] Tech,
    string? LiveUrl = null,
    string? RepoUrl = null,
    bool Confidential = false,
    CaseStudy? CaseStudy = null
);