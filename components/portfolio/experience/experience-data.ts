export const experience = [
  {
    company: "Freshcodes Technology",
    role: "Frontend Developer",
    dates: "May 2024 – Nov 2026",
    projects: [
      {
        title: "AI Agent Workflow Automation Platform",
        result: { score: "~65 → ~90", label: "Lighthouse performance score" },
        bullets: [
          "Built a node-based visual editor for AI automation workflows with drag-and-drop interactions and dynamic node connections.",
          "Engineered a schema-driven field renderer that generates configuration forms for different node types without hardcoding separate forms.",
          "Implemented real-time workflow state synchronization with Socket.IO, along with undo and redo, cut, copy and paste, and connection routing.",
          "Optimized large, complex workflows through custom state management, useCallback, and memoization.",
          "Improved search visibility through metadata optimization, semantic HTML, structured data, and crawlability improvements.",
        ],
      },
      {
        title: "Lingo Space – Interactive Language Learning Platform",
        bullets: [
          "Developed an interactive language learning platform using React.js, with image-based games, multiple-choice challenges, and level-based conversational learning.",
          "Engineered reusable UI components for multiple game formats, interactive assessments, and scenario-based learning modules.",
          "Integrated RESTful APIs for session-based conversations, dynamic learning content, and interactive learning workflows.",
          "Embedded responsive web interfaces in a Flutter mobile application through WebView, reusing the frontend across platforms.",
        ],
      },
      {
        title: "E-Commerce Rental Platform (Laptops & Mobiles)",
        bullets: [
          "Led end-to-end frontend development for a hardware leasing platform using Next.js App Router and React, with server-side rendering for fast page loads.",
          "Designed global UI state with Redux Toolkit and used TanStack Query for server-state caching and background API revalidation.",
          "Wrote unit and integration tests with Jest and React Testing Library to validate payment workflows and cart state.",
          "Integrated Stripe for subscription billing, rental plan selection, and recurring payments.",
        ],
      },
      {
        title: "Real Estate Web Application",
        bullets: [
          "Developed a property search platform with React and Tailwind CSS, using debounced queries and lazy loading to reduce API overhead.",
          "Integrated Google Maps and Street View for location exploration and built a customizable TanStack data table with client-side filtering and sorting.",
        ],
      },
    ],
  },
  {
    company: "Sarvadhi",
    role: "Frontend Developer",
    dates: "May 2023 – January 2024",
    projects: [
      {
        title: "Chrome Extension – LinkedIn Profile Scraper",
        bullets: [
          "Built a Chrome extension for automated lead extraction and integrated a Python backend to extract and process candidate profile data.",
          "Connected the ChatGPT API to analyze extracted profiles and generate personalized recruitment outreach messages.",
        ],
      },
      {
        title: "Admin Panel / CRM System",
        bullets: [
          "Developed an enterprise CRM interface secured with Google OAuth authentication.",
          "Implemented data-intensive tables with TanStack Table, including pagination, sorting, and bulk actions for large datasets.",
          "Standardized component unit testing with React Testing Library to keep the CRM stable through major updates.",
        ],
      },
    ],
  },
] as const;
