import type { Project } from "../types/project";

export const projects: Project[] = [
	{
		slug: "portfolio-site",
		title: "This Portfolio",
		summary: "A React and TypeScript site with client-side routing, and automated deployments through GitHub Actions.",
    role: "Sole Developer",
		tech: ["React", "TypeScript", "Tailwind CSS", "Vite", "GitHub Actions"],
		liveUrl: "https://spenceryoung.github.io/portfolio/",
		repoUrl: "https://github.com/spenceryoung/portfolio",
	},
  {
    slug: "event-administration",
    title: "Event Registration & Payments",
    summary: "A production registration and payments system. I led the team that added sub-events, sessions, and purchasable add-ons, moving admins' work out of Excel and into the app.",
    role: "Lead developer: led a team of 4",
    tech: ["C#", "ASP.NET MVC", "ASP.NET Web API", "SQL Server", "JavaScript", "PayPal API", "Azure DevOps"],
    confidential: true,
    caseStudy: {
      problem: "The system handled basic event registration and payment, but anything more complex didn't fit. Events with sub-events, multiple sessions, or extra items for sale had to be managed outside the app, so event admins tracked them by hand in Excel spreadsheets.",
      role:	"I joined after the initial release and took over as lead developer, leading a team of four developers. We used Azure DevOps for work tracking and CI/CD pipelines to build and deploy the application.",
      built: [
        {
          title: "Sub-events and sessions",
          description: "Extended the event model so one event could contain sub-events and individual sessions, and attendees could register for the specific parts they were attending.",
        },
        {
          title: "Payment add-ons",
          description: "Admins could set up extra purchasable items, each with its own price and available quantity, and attendees could add them during registration and pay through the existing PayPal checkout.",
        },
      ],
      result: "Event admins could manage sub-events, sessions, and add-ons inside the app instead of in separate Excel spreadsheets.",
    },
  },
	{
    slug: "attendee-medical-information",
    title: "Attendee Medical Information System",
    summary: "Replaced paper medical forms with an app that gave event medical staff quick access to event attendees' medical histories, medications, conditions, and allergies, and created a digital record of care for when incidents raised legal questions.",
    role: "Developer: on the team from the start",
    tech: ["C#", "ASP.NET MVC", "ASP.NET Web API", "SQL Server", "JavaScript", "Azure DevOps"],
    confidential: true,
    caseStudy: {
      problem: "Attendee medical information was collected on paper forms. Medical staff had to find the right form during a health issue, and there was no reliable digital record of attendees' information or of the medications given to them.",
      role: "I was a developer on the team from the project's start, working on the system through its design and build.",
      built: [
        { title: "Medical profiles", description: "Attendees recorded their medical history, medications, chronic conditions, allergies, and insurance information, so medical staff had it at hand during a health issue." },
        { title: "Registration prerequisite", description: "Event admins could require a completed medical profile before an attendee was allowed to register." },
        { title: "Medication tracking", description: "Medical staff could record and track when medications were given out to attendees." },
        { title: "Protecting sensitive data", description: "The database was encrypted, and access was controlled by our role-based security module, so users saw only the information their roles allowed." },
      ],
      result: "Paper forms were replaced with a secure digital system. Medical staff had attendee information at hand during health issues, and the organization had a digital trail of medical information and medications given that it could rely on if legal issues arose from an incident.",
    },
  }
];