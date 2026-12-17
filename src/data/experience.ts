import type { Role } from "@/types";

export const experience: Role[] = [
  {
    company: "Tramango",
    companyUrl: "https://tramango.com",
    title: "Full-Stack Engineer, Contract",
    period: "Sep 2026 – Present",
    location: "Lagos",
    current: true,
    description:
      "A Nigerian travel platform for flights, travel insurance, events and ticketing, airport rides and travel packages, built as Node.js microservices.",
    highlights: [
      "Built Tramango Rides, a new airport transfer and chauffeur booking product, in six days: the customer site, the operations back office and the backend. Every payment attempt has a fixed deadline and settles through one path, so money is never lost or counted twice, whether it arrives on time, late or twice.",
      "Built the events Guest List feature end to end, now live in production. Creators invite free guests one by one or through shareable registration links, and sign-up limits hold even when many people register at once. Guests reuse the existing QR check-in flow and stay out of revenue figures.",
      "Built role-based partner teams, an urgent request from 10 partners who needed to share account access with different roles for tighter operational control. Partners invite people by email as view-only Members or as Admins with the partner's full access, enforced on the server across the auth service, API gateway, events service and partner dashboard, with every role change audited.",
      "Fixed the travel insurance flow so customers could get quotes again, and rebuilt its booking forms to the Figma design with per-field validation and consistent layout.",
      "Built verified partner payouts with Paystack: a searchable list of every Nigerian bank, and account names resolved on the server before anything is saved, with clear errors for partners.",
      "Made scheduled event publishing run on time, with a backup check that catches missed schedules, and added automatic compression, cropping and validation for event image uploads.",
      "Work on how our services ship and stay up: CI/CD workflows, Docker images, Kubernetes deployment configuration, and tuning nodes, pods and rollouts so the platform stays reliable around the clock.",
    ],
    stack: ["Next.js", "Node.js", "Express", "PostgreSQL", "Prisma", "MongoDB", "Redis", "BullMQ", "Docker", "Kubernetes", "Paystack"],
    caseStudySlug: "tramango",
  },
  {
    company: "Hebron Startup Lab",
    companyUrl: "https://startup.covenantuniversity.edu.ng",
    title: "Technical Infrastructure Lead and Technical Startups Co-Lead",
    period: "Aug 2026 – Present",
    location: "Ota",
    current: true,
    description:
      "Covenant University's startup accelerator: student founders building companies, and the talents who build with them.",
    highlights: [
      "Lead the technical infrastructure and co-lead the technical startups department. Built HSL Hub, the platform that runs the activities of 10+ startups, their teams and the talent pool, from the API and database to the member app, admin dashboard and public pages.",
      "Grew a one-week MVP into a platform for founders and talents, with founder-reviewed join requests, a discipline-based People directory and public pages for the weekly community meetings.",
      "Restructured the community model mid-build without re-onboarding anyone, migrating every member automatically.",
      "Set the standard for how the platform fails: typed error codes, traceable request IDs and clear recovery for users.",
    ],
    stack: ["React", "TypeScript", "Express", "PostgreSQL", "Prisma", "Firebase Auth", "Sanity"],
    caseStudySlug: "hsl-hub",
  },
  {
    company: "LeadSage Africa",
    companyUrl: "https://www.leadsageafrica.com/",
    title: "Full-Stack Engineer, Contract",
    period: "Apr 2026 – Present",
    location: "Lagos",
    current: true,
    description:
      "A Nigerian property platform for long-term rentals, shortlets and office space, with digital leasing, an escrow-backed wallet and rent savings.",
    highlights: [
      "Designed and built SageAI, a WhatsApp assistant on NestJS, Gemini, Redis and BullMQ serving 300+ users, taking it from an urgent requirement to production in one week.",
      "Grounded SageAI's replies in each user's platform activity and conversation history, while giving the model only abstracted, minimum-necessary data, balancing personalisation against security risk and platform policy.",
      "Made SageAI resilient: Redis debouncing merges rapid-fire messages, transient Gemini failures retry with jittered backoff, and users get a clear reply when something fails.",
      "Redesigned dashboards and user workflows across property discovery, leasing, savings and payments, building from Figma in Next.js, TypeScript and Tailwind CSS.",
      "Ship through feature branches, pull requests and code review on a shared NestJS and Next.js codebase.",
    ],
    stack: ["Next.js", "NestJS", "TypeScript", "PostgreSQL", "Prisma", "Redis", "BullMQ", "Gemini"],
    caseStudySlug: "leadsage",
  },
  {
    company: "Echo",
    companyUrl: "https://www.echo-ng.com/",
    title: "Front-End Engineer",
    period: "Oct 2025 – Oct 2026",
    location: "Lagos",
    description:
      "A social impact platform that helps leaders gather feedback from their communities and rewards positive action.",
    highlights: [
      "Built the interfaces for the first platform connecting a student body of 8,000+ directly with school management, in React, TypeScript, Tailwind CSS and Framer Motion.",
      "Architected reusable components and type-safe form validation with Zod.",
      "Moved data fetching to TanStack Query for caching and synchronisation, making the app feel faster and more consistent.",
      "Worked with product designers and backend engineers in agile cycles to turn requirements into shipped features.",
    ],
    stack: ["React", "TypeScript", "TanStack Query", "Zod", "Framer Motion"],
    caseStudySlug: "echo",
  },
];
