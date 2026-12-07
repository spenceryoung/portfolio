namespace Portfolio.Api.Features.Projects;

public static class ProjectData
{
    public static readonly Project[] All =
    [
        new Project(
            Slug: "feature-flags",
            Title: "Feature Flag Module",
            Summary: "A feature flag system I built solo and used across all of our applications for five years, letting code move through environments without bottlenecks and letting flawed features be switched off immediately.",
            Role: "Solo project: design and build",
            Tech: ["C#", "ASP.NET MVC", "NuGet", "SQL Server"],
            Confidential: true,
            CaseStudy: new CaseStudy(
                Problem: "New features were hidden by commenting out code or adding a web.config key. Unfinished features held up code moving through environments, and turning a feature off meant changing code or config and releasing again, even when a flawed feature needed to be shut off right away.",
                Role: "I designed and built the module on my own, from the management interface to the NuGet package developers used in their applications.",
                Built:
                [
                    new BuiltItem("Flag management interface", "An ASP.NET MVC interface for creating feature flags, each with an active switch to turn its feature on or off."),
                    new BuiltItem("Scheduled activation", "Optional start and end dates let a feature turn on or off automatically at a set time, with no one needing to flip the switch."),
                    new BuiltItem("NuGet package", "Developers installed a NuGet package and wrapped new feature code in an if statement. Each flag had a GUID, which was passed to a method that fetched the flag and returned true or false."),
                    new BuiltItem("SQL support", "In certain cases, flags could also be checked from SQL, so features that lived in the database could be controlled the same way."),
                ],
                Result: "The module was used in all of our applications for five years. Code moved through environments without waiting on unfinished features, and when a flawed feature reached production, it could be shut off immediately with no code change or new release.")),

        // Port the other projects from projects.ts the same way
    ];
}