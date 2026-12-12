export type BackgroundMode = 'auto' | 'border-flood' | 'dark' | 'light' | 'alpha';

export interface ProjectItem {
  title: string;
  category: string;
  description: string;
  tags: string[];
  pipeline: string[];
  liveUrl?: string;
  repoUrl?: string;
  year: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  highlights: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface SocialLink {
  label: string;
  href: string;
  handle: string;
}

export interface PortraitConfig {
  imageSrc: string;
  alt: string;
  targetColumns: number;
  depthStrength: number;
  bgMode: BackgroundMode;
  bgThreshold: number;
  dotSize: number;
}

export interface PortfolioConfig {
  profile: {
    name: string;
    monogram: string;
    role: string;
    availability: string;
    location: string;
    headline: string;
    subheadline: string;
    aboutParagraphs: string[];
    highlights: Array<{ value: string; label: string }>;
    email: string;
    resumeUrl?: string;
  };
  portrait: PortraitConfig;
  experience: ExperienceItem[];
  education: EducationItem[];
  projects: ProjectItem[];
  skills: SkillGroup[];
  socials: SocialLink[];
}

export const portfolioConfig: PortfolioConfig = {
  profile: {
    name: 'Ayan Pal',
    monogram: 'AP.',
    role: 'Creative Developer & Backend Engineer',
    availability: '2 Years Exp · Bengaluru',
    location: 'Bengaluru, Karnataka, India',
    headline: 'Building resilient Java & Spring Boot backend systems.',
    subheadline:
      'Software Engineer with 2 years of experience in backend development using Java 17 and Spring Boot—specializing in RESTful APIs, legacy migrations, business logic, and performance optimization.',
    aboutParagraphs: [
      'I am a Software Engineer based in Bengaluru with 2 years of hands-on experience building and scaling production backend services using Java 17 and Spring Boot.',
      'My work spans migrating enterprise legacy platforms without breaking API contracts, designing formula-driven payroll calculation engines, implementing multi-step workflow state machines, and optimizing database performance through thread-safe caching and root-cause debugging.',
    ],
    highlights: [
      { value: '2 Years', label: 'Backend Experience' },
      { value: 'Java 17', label: 'Spring Boot 3.2 & APIs' },
      { value: 'SQL & Cache', label: 'MySQL, PostgreSQL, TTL' },
    ],
    email: 'ayan.pal010@gmail.com',
  },
  portrait: {
    imageSrc: `${import.meta.env.BASE_URL}portrait.jpg`,
    alt: 'Portrait of Ayan Pal',
    targetColumns: 175,
    depthStrength: 0.52,
    bgMode: 'auto',
    bgThreshold: 44,
    dotSize: 3.15,
  },
  experience: [
    {
      role: 'Junior Software Engineer',
      company: 'RIM India Private Limited',
      period: '2025 – Present',
      highlights: [
        'Migrated an enterprise HRMS & workplace operations backend from ASP.NET MVC 4.8 to Java 17 / Spring Boot 3.2, preserving existing API contracts, route structures, and request/response schemas for seamless Angular frontend integration.',
        'Designed PayrollCalculationEngine to dynamically evaluate salary structures (CTC, MCTC, Basic, HRA, Conveyance, PF, ESI, Gratuity, PT, TDS) using database-driven component formulas, conditional expressions, and statutory rules.',
        'Implemented end-to-end state machines for leave applications (manager/HR approval, comp-off, withdrawal, cancellation), overtime (OT) tracking, WFH login/screenshot logging, and employee lifecycle management.',
        'Resolved critical production issues and deployment-related defects, minimizing service disruptions and ensuring application stability.',
        'Implemented thread-safe caching using ConcurrentHashMap with a 5-minute TTL, reducing redundant database stored procedure executions and improving payroll calculation efficiency.',
        'Developed backend services for vendor/subcontractor onboarding, shift/OT/salary reporting (SubcontractorService), and daily security gate verification and access card allocation/return tracking (SecurityGateService).',
      ],
    },
    {
      role: 'Software Engineer Trainee',
      company: 'Victorious Infotech',
      period: '2024 – 2025',
      highlights: [
        'Implemented features in existing production codebases according to business requirements, ensuring seamless integration and functionality.',
        'Developed and maintained backend applications using Java and Spring Boot Framework components.',
        'Enabled inter-service communication via RESTful APIs across backend modules.',
        'Debugged applications by analyzing code flow to identify and resolve root causes of issues.',
      ],
    },
    {
      role: 'SDE Intern',
      company: 'IGMI',
      period: '2021',
      highlights: [
        'Contributed to the Astrology Website project.',
        'Worked on reducing API response latency across backend endpoints.',
      ],
    },
  ],
  education: [
    {
      degree: 'B.Tech in Computer Science and Engineering',
      institution: 'NSHM Knowledge Campus',
      period: '2018 – 2022',
    },
    {
      degree: 'Intermediate (XII)',
      institution: 'Sree Sree Ramkrishna Vidyapeeth',
      period: '2016 – 2018',
    },
    {
      degree: 'Matriculation (X)',
      institution: 'Suri P&CMM High School',
      period: '2016',
    },
  ],
  projects: [
    {
      title: 'Enterprise HRMS Backend Migration',
      category: 'RIM India · Architecture',
      year: '2025 – Present',
      description:
        'Migrated a full enterprise HRMS & workplace operations backend from ASP.NET MVC 4.8 to Java 17 / Spring Boot 3.2 while preserving all API contracts, route structures, and schemas for zero-breakage Angular integration.',
      pipeline: ['ASP.NET MVC 4.8', 'Contract Mapping', 'Spring Boot 3.2', 'Angular UI'],
      tags: ['Java 17', 'Spring Boot 3.2', 'REST APIs', 'Contract Parity'],
    },
    {
      title: 'Dynamic PayrollCalculationEngine',
      category: 'RIM India · Core Engine',
      year: '2025 – Present',
      description:
        'Built a dynamic payroll evaluation engine computing CTC, MCTC, Basic, HRA, Conveyance, PF, ESI, Gratuity, PT, and TDS from database-driven formulas and statutory rules—paired with a 5-minute TTL ConcurrentHashMap cache.',
      pipeline: ['DB Formulas', '5m TTL Cache', 'PayrollEngine', 'CTC / PF / TDS'],
      tags: ['Java 17', 'ConcurrentHashMap', 'Stored Procedures', 'SQL'],
    },
    {
      title: 'Leave, OT & Workforce State Machines',
      category: 'RIM India · Workflows',
      year: '2025 – Present',
      description:
        'Implemented end-to-end workflow state machines covering manager/HR leave approvals, comp-off, withdrawal, cancellation, overtime tracking, WFH login/screenshot logging, and employee lifecycle management.',
      pipeline: ['Request Event', 'State Machine', 'Approval / OT', 'Lifecycle Audit'],
      tags: ['Spring Boot', 'State Machines', 'Business Logic', 'MySQL / PostgreSQL'],
    },
    {
      title: 'Subcontractor & Security Gate Services',
      category: 'RIM India · Operations',
      year: '2025 – Present',
      description:
        'Developed SubcontractorService for vendor onboarding and shift/OT/salary reporting alongside SecurityGateService for daily gate verification and access card allocation/return tracking.',
      pipeline: ['Vendor Onboarding', 'SubcontractorService', 'SecurityGateService', 'Gate & Card Logs'],
      tags: ['Spring Boot', 'Service Layer', 'RESTful APIs', 'Production Ops'],
    },
  ],
  skills: [
    {
      label: 'Primary Skills',
      items: ['Java 17', 'Spring Boot', 'REST API', 'Data Structures & Algorithms'],
    },
    {
      label: 'Database',
      items: ['MySQL', 'PostgreSQL'],
    },
    {
      label: 'Tools & Platforms',
      items: ['Git', 'IntelliJ', 'VS Code', 'JIRA', 'Confluence', 'JUnit', 'Maven', 'Copilot (AI)'],
    },
    {
      label: 'Problem Solving',
      items: ['Troubleshooting', 'Debugging', 'Root Cause Analysis', 'Multithreading', 'Operating System'],
    },
  ],
  socials: [
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/ayan-pal-03095b1b3',
      handle: 'in/ayan-pal-03095b1b3',
    },
    {
      label: 'GitHub',
      href: 'https://github.com/ayan00123',
      handle: '@ayan00123',
    },
    {
      label: 'Coding Ninjas',
      href: 'https://www.naukri.com/code360/profile/Thenightking',
      handle: 'Ninja Dominator',
    },
    {
      label: 'Email',
      href: 'mailto:ayan.pal010@gmail.com',
      handle: 'ayan.pal010@gmail.com',
    },
  ],
};
