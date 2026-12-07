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
      "Took over as lead developer of an event registration and payments platform shortly after its initial release, directing a team of 4 to add sub-events, sessions, and add-ons and to extend the existing PayPal payment system with partial payments and expanded refund and fee-waiver functionality, supporting about 10,000 events and 60,000 payment records over two years for a nationwide, 60,000-member organization.",
      "Designed and built solo a feature flag module used across all of our applications for five years, letting code move through environments without waiting on unfinished features and letting flawed features be shut off with no code change or release.",
      "As release manager for 40+ applications, built or maintained a CI/CD pipeline for each in Azure DevOps, reducing accidental code releases to near zero, and built solo a change management system adopted across the IT department that tied every release to UAT-passed work with an approval trail and rollback plan.",
      "Built the incident forms and mitigation plan review chain for an organization-wide safety management system, routing each plan by incident location up through the organization's structure.",
      "Helped build a medical information system from its start as part of the development team, replacing paper forms and giving event medical staff secure access to attendees' medical histories, medications, and allergies through an encrypted database and role-based access.",
      "Co-built a secure REST API in .NET 10 that let an external partner search and retrieve member-specific data, hosted in Azure with API Management and API key authentication.",
      "Managed branching and releases for 40+ applications, building or maintaining a CI/CD pipeline for each in Azure DevOps and reducing accidental code releases to near zero, while diagnosing, fixing, and releasing daily hotfixes across the full code base.",
    ],
    tech: ["C#", ".NET MVC", ".NET Web API", ".NET 10", "Razor", "JavaScript", "SQL Server", "T-SQL", "Azure", "Azure APIM", "Azure DevOps", "PayPal API"],
    projectSlugs: ["event-administration", "medical-information", "change-management", "safety-management", "feature-flags"],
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