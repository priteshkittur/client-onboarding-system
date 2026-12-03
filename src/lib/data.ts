export type ClientStatus = "Onboarding" | "Active" | "Needs review";

export type Client = {
  id: string;
  company: string;
  contact: string;
  email: string;
  plan: string;
  status: ClientStatus;
  progress: number;
  initials: string;
  color: string;
  joined: string;
  nextStep: string;
};

export const clients: Client[] = [
  {
    id: "northstar-labs",
    company: "Northstar Labs",
    contact: "Olivia Chen",
    email: "olivia@northstarlabs.com",
    plan: "Scale",
    status: "Onboarding",
    progress: 72,
    initials: "NL",
    color: "bg-[#e6edf9] text-[#456495]",
    joined: "Oct 24, 2024",
    nextStep: "Connect your data sources",
  },
  {
    id: "meridian-studio",
    company: "Meridian Studio",
    contact: "Marcus Williams",
    email: "marcus@meridian.studio",
    plan: "Growth",
    status: "Active",
    progress: 100,
    initials: "MS",
    color: "bg-[#f7eadb] text-[#9b6630]",
    joined: "Oct 21, 2024",
    nextStep: "Book your first monthly review",
  },
  {
    id: "evergreen-co",
    company: "Evergreen Co.",
    contact: "Priya Patel",
    email: "priya@evergreen.co",
    plan: "Scale",
    status: "Needs review",
    progress: 48,
    initials: "EC",
    color: "bg-[#e4f0e9] text-[#35644f]",
    joined: "Oct 18, 2024",
    nextStep: "Review the brand questionnaire",
  },
  {
    id: "atlas-ventures",
    company: "Atlas Ventures",
    contact: "Ethan Brooks",
    email: "ethan@atlasventures.io",
    plan: "Enterprise",
    status: "Onboarding",
    progress: 35,
    initials: "AV",
    color: "bg-[#eee9f6] text-[#725899]",
    joined: "Oct 16, 2024",
    nextStep: "Invite your team",
  },
  {
    id: "fieldwork-design",
    company: "Fieldwork Design",
    contact: "Sofia Garcia",
    email: "sofia@fieldwork.design",
    plan: "Growth",
    status: "Active",
    progress: 100,
    initials: "FD",
    color: "bg-[#f5e5e5] text-[#9b5555]",
    joined: "Oct 12, 2024",
    nextStep: "Share your latest project",
  },
];

export const teamMembers = [
  {
    name: "Alex Morgan",
    email: "alex@clientflow.co",
    role: "Workspace admin",
    clients: 12,
    status: "Active",
  },
  {
    name: "Jamie Rivera",
    email: "jamie@clientflow.co",
    role: "Client success",
    clients: 8,
    status: "Active",
  },
  {
    name: "Taylor Kim",
    email: "taylor@clientflow.co",
    role: "Project manager",
    clients: 6,
    status: "Active",
  },
  {
    name: "Sam Patel",
    email: "sam@clientflow.co",
    role: "Client success",
    clients: 5,
    status: "Invited",
  },
];

export const onboardingActivity = [
  { title: "Kickoff call completed", client: "Northstar Labs", time: "2 hours ago" },
  { title: "Brand questionnaire shared", client: "Evergreen Co.", time: "Yesterday" },
  { title: "Workspace created", client: "Atlas Ventures", time: "Yesterday" },
];

export const onboardingSteps = [
  { label: "Welcome & kickoff", done: true },
  { label: "Company details", done: true },
  { label: "Invite your team", done: true },
  { label: "Connect data sources", done: false },
  { label: "First strategy session", done: false },
];
