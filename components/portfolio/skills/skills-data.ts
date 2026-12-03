export const skillGroups = [
  { name: "Languages", label: "Languages", x: 47, y: 43, description: "Languages and web standards for frontend development.", tools: ["JavaScript (ES6+)", "TypeScript", "HTML5", "CSS3"] },
  { name: "Frameworks & Libraries", label: "Frameworks", x: 28, y: 11, description: "Application rendering, routing, and state and data management.", tools: ["React.js", "Next.js (App Router, SSR/SSG)", "Redux Toolkit", "TanStack Query", "TanStack Table"] },
  { name: "Styling & UI", label: "Styling & UI", x: 18, y: 36, description: "Responsive styling and accessible component primitives.", tools: ["Tailwind CSS", "SCSS", "Shadcn/UI", "Radix UI"] },
  { name: "Testing & Quality", label: "Testing", x: 80, y: 42, description: "Tools for testing components and application workflows.", tools: ["Jest", "React Testing Library", "Vitest"] },
  { name: "APIs & Integrations", label: "APIs", x: 72, y: 15, description: "API clients, real-time communication, and mobile web integration.", tools: ["RESTful APIs", "Socket.IO", "Axios", "Flutter WebView"] },
  { name: "Performance & SEO", label: "Performance", x: 24, y: 64, description: "Tools and practices for improving page speed and search visibility.", tools: ["Core Web Vitals", "Lighthouse", "Technical SEO"] },
  { name: "Cloud & Deployment", label: "Deployment", x: 73, y: 69, description: "Containers, cloud tooling, and deployment platforms.", tools: ["Docker", "Docker Compose", "AWS ECR", "AWS CLI", "Vercel", "Netlify", "Render"] },
  { name: "Developer Tools", label: "Dev tools", x: 29, y: 87, description: "Version control, API testing, and design collaboration.", tools: ["Git", "GitHub", "Postman", "Figma"] },
  { name: "AI-Assisted Development", label: "AI tools", x: 59, y: 89, description: "AI tools for prototyping, implementation, and code review.", tools: ["ChatGPT", "Codex", "Cursor", "Claude", "Google Gemini", "Antigravity"] },
] as const;

export const skillConnections = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 8], [1, 2], [1, 4], [2, 5], [3, 4], [3, 6], [5, 7], [6, 8], [7, 8]] as const;
