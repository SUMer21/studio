# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

<div align="center"> <img src="https://placehold.co/800x300.png?text=Liveness+Login+App" alt="Project Banner" data-ai-hint="abstract geometric pattern" /> </div> <p align="center"> A modern, secure, and user-friendly login flow built with Next.js, featuring OTP authentication and an AI-powered liveness check to ensure a real user is present. </p>
Seamless OTP Authentication: Securely log in using a one-time password sent to your mobile device.
AI-Powered Liveness Check: Utilizes Genkit and Google's Gemini model to verify user presence with a selfie.
Real-time Face Centering: Provides live feedback (Move Left, Move Right, etc.) to guide users to perfectly center their face for the selfie capture.
Sleek & Animated UI: A beautiful, responsive interface built with Shadcn/UI and animated with Framer Motion for a smooth user experience.
Modern Tech Stack: Leverages the best of the modern web with Next.js App Router, Server Components, and Server Actions.
Framework: Next.js (App Router)
Language: TypeScript
Styling: Tailwind CSS
UI Components: Shadcn/UI
AI/Generative: Genkit (Gemini)
Animations: Framer Motion
Form Handling: React Hook Form & Zod
Follow these instructions to get a copy of the project up and running on your local machine for development and testing.

Node.js (v18 or later recommended)
npm or yarn
Clone the repository (or download the source code):
git clone <your-repository-url>

Navigate to the project directory:
cd liveness-login

Install dependencies:
npm install

Run the development server:
npm run dev

The application will be available at http://localhost:9002.

Here's an overview of the key files and directories in the project:

.
├── src
│   ├── app                 # Next.js App Router: pages, layouts, and server actions
│   │   ├── actions.ts      # Server Actions for form submissions (OTP, Selfie Upload)
│   │   ├── globals.css     # Global styles and Tailwind CSS configuration
│   │   ├── layout.tsx      # Root layout
│   │   └── page.tsx        # Main entry page
│   │
│   ├── components          # Reusable React components
│   │   ├── ui              # Shadcn/UI components
│   │   ├── login-flow.tsx  # Main state machine for the login process
│   │   ├── liveness-check.tsx # Component for camera access and selfie capture
│   │   └── ...
│   │
│   ├── ai                  # Genkit flows and AI-related logic
│   │   ├── flows
│   │   │   └── center-face-flow.ts # Genkit flow for face centering guidance
│   │   └── genkit.ts       # Genkit configuration
│   │
│   └── lib                 # Utility functions
│       └── utils.ts
│
├── next.config.ts          # Next.js configuration
├── tailwind.config.ts      # Tailwind CSS configuration
└── package.json            # Project dependencies and scripts
