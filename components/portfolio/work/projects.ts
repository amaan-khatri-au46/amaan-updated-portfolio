export interface Project {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  responsibilities: string;
  features: string[];
  challenge: string;
  technologies: string[];
  achievement?: string;
  images?: { src: string; label: string }[];
  video?: string;
  liveUrl?: string;
  githubUrl?: string;
}

export const projects: Project[] = [
  {
    id: 1, slug: "workflow", title: "AI Agent Workflow Automation Platform",
    category: "AI Automation & Complex Frontend Engineering",
    summary: "A visual workflow builder for connecting, configuring and orchestrating AI agents on an interactive canvas.",
    description: "Users assemble AI workflows by connecting nodes and configuring each step directly on the canvas.",
    responsibilities: "Built the workflow editor, schema-driven configuration forms and real-time synchronization with Socket.IO. Improved technical SEO through metadata, semantic HTML, structured data and crawlability.",
    features: ["Drag-and-drop nodes and connection routing", "Schema-driven configuration", "Real-time state synchronization", "Undo, redo, cut, copy and paste"],
    challenge: "Keep large graphs responsive while coordinating edits, connections and real-time updates.",
    technologies: ["React.js", "JavaScript", "Socket.IO", "Dynamic UI architecture", "Custom state management"],
    achievement: "Improved the platform’s Lighthouse performance score from approximately 65 to 90.",
    liveUrl: "https://app.syngentix.ai/",
    images: [
      { src: "/projects/syngentix-workflow.webp", label: "Workflow Editor" },
      { src: "/projects/syngentix-agents.webp", label: "Agents" },
      { src: "/projects/syngentix-workflows.webp", label: "Workflows" },
      { src: "/projects/syngentix-templates.webp", label: "Templates" },
      { src: "/projects/syngentix-chat.webp", label: "Agent Chat" },
    ],
  },
  {
    id: 2, slug: "learning", title: "Lingo Space – Interactive Language Learning Platform",
    category: "EdTech & Interactive Learning",
    summary: "An interactive learning platform that brings visual games, quizzes and conversation practice into one experience.",
    description: "Learners move between image-based challenges, multiple-choice questions and level-based conversational practice.",
    responsibilities: "Built reusable React components for games, assessments and scenario-based lessons. Integrated REST APIs for session-based conversations and dynamic content, along with authentication and analytics.",
    features: ["Image-based games and multiple-choice challenges", "Interactive assessments and scenario-based lessons", "Level-based conversational practice", "Responsive web interfaces embedded in a Flutter app through WebView"],
    challenge: "Reuse the same frontend across web and Flutter while keeping games, assessments and conversational sessions consistent.",
    technologies: ["React.js", "JavaScript", "RESTful APIs", "Flutter WebView", "Google Authentication", "Google Analytics", "Microsoft Clarity"],
    liveUrl: "https://gv.app.lingospace.ai/",
    images: [
      { src: "/projects/lingo-topics.webp", label: "Topic selection" },
      { src: "/projects/lingo-scenarios.webp", label: "Scenario selection" },
      { src: "/projects/lingo-tutor.webp", label: "Tutor warm-up" },
      { src: "/projects/lingo-listening.webp", label: "Listening practice" },
      { src: "/projects/lingo-fill-in.webp", label: "Fill in the blank" },
      { src: "/projects/lingo-matching.webp", label: "Vocabulary matching" },
    ],
  },
  {
    id: 3, slug: "rental", title: "E-Commerce Rental Platform",
    category: "E-Commerce & Subscription Management",
    summary: "A hardware leasing platform that takes customers from device discovery to recurring rental payments.",
    description: "Customers browse laptops and mobile devices, choose a rental plan and complete subscription checkout.",
    responsibilities: "Led frontend development, responsive architecture, state management, Stripe integration and checkout testing.",
    features: ["Product discovery and rental plans", "Shopping cart and checkout", "Stripe subscriptions and recurring payments", "Server rendering, caching and background revalidation"],
    challenge: "Keep device, plan and cart state consistent through checkout and subscription billing.",
    technologies: ["Next.js", "React.js", "Redux Toolkit", "TanStack Query", "Stripe", "Jest", "React Testing Library"],
  },
  {
    id: 4, slug: "estate", title: "Real Estate Web Application",
    category: "Geospatial Interfaces & Data Visualization",
    summary: "A property discovery experience that pairs interactive maps with searchable, structured listings.",
    description: "Users explore locations with map and Street View integrations while refining and comparing property information.",
    responsibilities: "Built search, filtering, property tables and Google Maps and Street View integrations.",
    features: ["Map and Street View exploration", "Debounced search and lazy loading", "Property tables with filtering and sorting", "Optimized API requests"],
    challenge: "Synchronize map exploration with property data while limiting unnecessary requests and re-renders.",
    technologies: ["React.js", "Tailwind CSS", "Google Maps API", "Street View API", "TanStack Table"],
  },
  {
    id: 5, slug: "recruitment", title: "AI-Powered LinkedIn Profile Scraper",
    category: "Browser Extension & Recruitment Automation",
    summary: "A Chrome extension that turns candidate profile information into personalized recruitment outreach.",
    description: "The extension connects profile extraction, structured backend processing and AI-generated messaging in one workflow.",
    responsibilities: "Developed the extension interface and integrated Python services and the ChatGPT API.",
    features: ["Candidate profile extraction", "Structured profile processing", "AI-assisted profile analysis", "Personalized recruitment message generation"],
    challenge: "Coordinate browser-extension interactions, backend requests and generated outreach across an asynchronous workflow.",
    technologies: ["JavaScript", "Chrome Extension APIs", "Python backend integration", "REST APIs", "ChatGPT API"],
  },
];
