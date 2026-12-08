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
				Role: "I designed and built the module from the management interface to the shared NuGet package we integrated into our applications.",
				Built:
				[
					new BuiltItem("Flag management interface", "An ASP.NET MVC interface for creating feature flags, each with an active switch to turn its feature on or off."),
					new BuiltItem("Scheduled activation", "Optional start and end dates let a feature turn on or off automatically at a set time, with no one needing to flip the switch."),
					new BuiltItem("NuGet package", "Developers installed a NuGet package and wrapped new feature code in an if statement. Each flag had a GUID, which was passed to a method that fetched the flag and returned true or false."),
					new BuiltItem("SQL support", "In certain cases, flags could also be checked from SQL, so features that lived in the database could be controlled the same way."),
				],
				Result: "The module was used in all of our applications for five years. Code moved through environments without waiting on unfinished features, and when a flawed feature reached production, it could be shut off immediately with no code change or new release.")),

		new Project(
			Slug: "change-management",
			Title: "Change Management System",
			Summary: "A change request and approval system I built solo as release manager, integrated with Azure DevOps and adopted across the IT department, giving every change a documented approval trail and rollback plan.",
			Role: "Solo project: design and build",
			Tech: ["C#", "ASP.NET Core Razor Pages", "SQL Server", "Azure DevOps API"],
			Confidential: true,
			CaseStudy: new CaseStudy(
				Problem: "Changes were tracked using a simple form with a few text boxes. The approval process was trivial, with no connection to the work being released, and when a new problem showed up in a system, there was little record of what had changed or how to undo it.",
				Role: "As release manager, I designed and built the system to track the releases I was managing. It grew from my own tool into one the whole IT department relied on.",
				Built:
				[
					new BuiltItem("Change requests", "The person making a change, whether in applications, database administration, infrastructure, or security, submitted a change request describing it, including a rollback plan."),
					new BuiltItem("Approval workflow", "Users with approval permissions could approve or deny a request, or send it back to the requester with comments for revision."),
					new BuiltItem("Azure DevOps integration", "Integrated with the Azure DevOps API to pull in work items tagged UAT Pass, so a change request could only include work that had already passed user acceptance testing."),
					new BuiltItem("Email notifications", "Queued emails through the organization's email server to notify the right people as requests were submitted, approved, denied, or sent back."),
				],
				Result: "Change requests from every IT team moved into one system with a clear approval trail, and releases were tied directly to work that had passed UAT. When a new problem came up in a system, there was a documented record of recent changes, each with its own rollback plan.")),

		new Project(
			Slug: "event-administration",
			Title: "Event Registration System",
			Summary: "Assumed technical leadership of a registration and payments platform post-launch, spearheading new features that supported 10,000+ events over two years for a nationwide, 60,000 member organization and moved admin workflows out of Excel into the app.",
			Role: "Lead developer: led a team of 4",
			Tech: ["C#", "ASP.NET MVC", "ASP.NET Web API", "SQL Server", "T-SQL", "JavaScript", "PayPal API", "Azure DevOps"],
			Confidential: true,
			CaseStudy: new CaseStudy(
				Problem: "The platform launched with basic event registration and payment, but a nationwide organization of 60,000 members requested more flexibility. Events with sub-events, multiple sessions, or extra items for sale didn't fit the system, so event admins tracked them by hand in Excel spreadsheets, and payment exceptions like refunds and waived fees had minimal functionality.",
				Role: "I joined shortly after the initial release and took over as lead developer, directing a team of four developers. We used Azure DevOps for work tracking and CI/CD pipelines to build and release the application.",
				Built:
				[
					new BuiltItem("Sub-events and sessions", "Extended the event model so one event could contain sub-events and individual sessions, and attendees could register for the specific parts they were attending."),
					new BuiltItem("Payment add-ons", "Admins could set up extra purchasable items, each with its own price and available quantity, and attendees could add them during registration."),
					new BuiltItem("Payment processing", "Enhanced payment processing on the PayPal API, covering partial and full payments for events and add-ons, refunds, and an admin tool for waiving attendee pricing. The system handled about 60,000 payment records."),
					new BuiltItem("Registration prerequisites", "Implemented registration and attendance prerequisites based on members' organizational achievements and completed health profiles, writing SQL Server stored procedures against the organization's shared member database."),
				],
				Result: "The platform supported about 10,000 events over two years and roughly 60,000 payment records. Event admins could manage sub-events, sessions, add-ons, refunds, and waived fees inside the app instead of in separate Excel spreadsheets.")),

		new Project(
			Slug: "safety-management",
			Title: "Safety Management System",
			Summary: "An incident management system that took incidents from initial report through causal analysis, hierarchical review, and mitigation planning, replacing a minimal safety app with a consistent process across the organization.",
			Role: "Developer: built incident forms and the mitigation review chain",
			Tech: ["C#", "ASP.NET MVC", "ASP.NET Web API", "SQL Server", "JavaScript", "Azure DevOps"],
			Confidential: true,
			CaseStudy: new CaseStudy(
				Problem: "The organization's previous safety app was minimal. It couldn't take an incident through a structured review, so the process varied from place to place and leadership had little visibility into incidents or how they were being addressed.",
				Role: "I was a developer on the team that built the system. I built parts of the incident forms and the mitigation plan review chain.",
				Built:
				[
					new BuiltItem("Incident records", "When an incident occurred, a record captured who was involved, where it happened, what property was involved, and other key details, then went to the appropriate personnel for review."),
					new BuiltItem("Causal factor review", "Causal factors were entered and reviewed up a hierarchical chain, so each level of the organization signed off on the analysis."),
					new BuiltItem("Mitigation review chain", "I built the review chain for mitigation plans, which routed each plan based on where the incident occurred and moved it up through the organization's structure for review."),
					new BuiltItem("Mitigation planning", "Each incident ended with a mitigation plan aimed at preventing it from happening again."),
				],
				Result: "Incidents across the organization followed one consistent process from report to mitigation, and leadership gained visibility into incidents, their causes, and the plans to prevent them.")),

		new Project(
			Slug: "medical-information",
			Title: "Medical Information System",
			Summary: "Replaced paper medical forms with an app that gave event medical staff quick access to event attendees' medical histories, medications, conditions, and allergies, and created a digital record of care for when incidents raised legal questions.",
			Role: "Developer: on the team from the start",
			Tech: ["C#", "ASP.NET MVC", "ASP.NET Web API", "SQL Server", "JavaScript", "Azure DevOps"],
			Confidential: true,
			CaseStudy: new CaseStudy(
				Problem: "Attendee medical information was collected on paper forms. Medical staff had to find the right form during a health issue, and there was no reliable digital record of attendees' information or of the medications given to them.",
				Role: "I was a developer on the team from the project's start, working on the system through its design and build.",
				Built:
				[
					new BuiltItem("Medical profiles", "Attendees recorded their medical history, medications, chronic conditions, allergies, and insurance information, so medical staff had it at hand during a health issue."),
					new BuiltItem("Registration prerequisite", "Event admins could require a completed medical profile before an attendee was allowed to register."),
					new BuiltItem("Medication tracking", "Medical staff could record and track when medications were given out to attendees."),
					new BuiltItem("Protecting sensitive data", "The database was encrypted, and access was controlled by our role-based security module, so users saw only the information their roles allowed."),
				],
				Result: "Paper forms were replaced with a secure digital system. Medical staff had attendee information at hand during health issues, and the organization had a digital trail of medical information and medications given that it could rely on if legal issues arose from an incident.")),

		new Project(
			Slug: "portfolio-site",
			Title: "This Portfolio",
			Summary: "A React and TypeScript site with client-side routing, and automated deployments through GitHub Actions.",
			Role: "Sole Developer",
			Tech: ["React", "TypeScript", "Tailwind CSS", "Vite", "GitHub Actions"],
			LiveUrl: "https://spenceryoung.github.io/portfolio/",
			RepoUrl: "https://github.com/spenceryoung/portfolio"),
	];
}