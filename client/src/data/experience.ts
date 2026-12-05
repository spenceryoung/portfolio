export type Role = {
  title: string;
  organization: string;
  location: string;
  remote?: boolean;
  start: string;
  end: string;
  highlights: string[];
  tech: string[];
  projectSlugs?: string[];
};

export const roles: Role[] = [
  {
    title: "Software Engineer",
    organization: "Civil Air Patrol NHQ",
    location: "Maxwell AFB, AL",
    remote: true,
    start: "2017",
    end: "2026",
    highlights: [
      "Lead developer of an event registration platform that supported approximately 10,000 events over two years for a nationwide, 60,000-member organization, directing a team of 4 developers after taking over shortly after initial release.",
      "Built payment processing on the PayPal API (approximately 60,000 payment records), including partial and full payments for events and add-ons, refunds, and an admin tool for waiving attendee pricing.",
      "Implemented event registration and attendance prerequisites based on organizational achievements and completed health profiles, writing SQL Server stored procedures against the organization's shared member database.",
      "Co-built a secure REST API in .NET 10 that let an external partner search and retrieve member-specific data, hosted in Azure with API Management and API key authentication.",
      "Managed branching and releases for 40+ applications, building a CI/CD pipeline for each in Azure DevOps and reducing accidental code releases to near zero, while diagnosing, fixing, and releasing daily hotfixes across the full code base.",
    ],
    tech: ["C#", ".NET MVC", ".NET Web API", ".NET 10", "Razor", "JavaScript", "SQL Server", "T-SQL", "Azure", "Azure APIM", "Azure DevOps", "PayPal API"],
    projectSlugs: ["event-administration", "attendee-medical-information", "change-management", "safety-management", "feature-flags"],
  },
  {
    title: "Web Developer",
    organization: "Human Design",
    location: "Boulder, CO",
    start: "2015",
    end: "2015",
    highlights: [
      "Built highly custom front ends on Squarespace for 3 clients, including globally recognized brands, translating brand identity into responsive websites focused on marketing and audience growth.",
      "Partnered with UI/UX designers to implement complex custom designs within Squarespace's platform constraints, building interactive components in Mithril.js such as a clickable image grid with detail modals.",
      "Delivered a marketing website and blog for a client, building a custom front end in HTML, CSS, and JavaScript on top of Squarespace's CMS.",
    ],
    tech: ["HTML", "CSS", "JavaScript", "jQuery", "Mithril.js", "Squarespace"],
  },
  {
    title: "Junior Developer",
    organization: "Dragon Dev",
    location: "Boulder, CO",
    start: "2014",
    end: "2015",
    highlights: [
      "Built ASP.NET Web Forms applications in VB.NET, including intake forms that streamlined data collection workflows.",
      "Contributed to a mobile scheduling app for a food delivery charity, built with AngularJS and packaged for mobile with Apache Cordova.",
    ],
    tech: ["VB.NET", "ASP.NET Web Forms", "AngularJS", "Apache Cordova"],
  },
];