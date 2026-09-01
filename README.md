# Spartan Tasks

A focused, mobile-optimized assignment and task management application designed for students. Spartan Tasks streamlines coursework, project deliverables, club responsibilities, and personal goals through an intentional step-by-step creation wizard, an interactive calendar agenda, audio feedback, and weekly progress analytics.

---

## Key Features

- **Step-by-Step Task Creation Wizard**: Focus on one detail at a time—assignment title, course/club tags, deadline presets, priority levels, and categories—reducing cognitive overload.
- **Interactive Calendar & Day Agenda**:
  - Month grid overview showing scheduled assignments with category color markers.
  - Interactive day agenda displaying tasks due on any selected date.
  - Dedicated backlog for flexible, open-ended tasks with no due date.
- **Full In-Place Editing**: Click the pencil icon on any task card to edit its title, category, course tag, deadline, priority, or delete it directly.
- **Category Organization**: Separate workflows for **Homework**, **Projects**, **Clubs**, and **General Tasks**.
- **Smart Course & Club Tagging**: Remembers frequently used course codes (e.g., `CSE 331`, `PHY 183`) for rapid one-tap tagging.
- **Audio Feedback & Celebrations**: Audio chimes for step navigation, task completions, and confetti celebrations upon checking off items.
- **Deadline Tracking & Notifications**: Automatic classification into Overdue, Due Today, Due Tomorrow, and Upcoming with browser notification support.
- **Weekly Completed Dashboard**: Track assignments finished over the current week to visualize productivity and stay motivated.
- **Local Persistence & Export/Import**: All task data is safely stored in local browser storage, with easy JSON backup and restore capabilities.

---

## Tech Stack

- **Framework**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Motion](https://motion.dev/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Celebration Effects**: [Canvas Confetti](https://www.npmjs.com/package/canvas-confetti)

---

## Getting Started

### Prerequisites

- Node.js (version 18+ recommended)
- npm, yarn, or pnpm

### Installation

1. Clone or download the repository:
   ```bash
   git clone <repository-url>
   cd spartan-tasks
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:3000`.

---

## Available Scripts

- `npm run dev` – Starts the Vite development server on `http://localhost:3000`.
- `npm run build` – Bundles the application for production.
- `npm run preview` – Locally previews the production build.
- `npm run lint` – Runs TypeScript type checking (`tsc --noEmit`).

---

## Project Structure

```
├── public/                 # Static assets and icons
├── src/
│   ├── components/         # React UI components
│   │   ├── BottomNavigation.tsx      # Bottom tab navigation bar
│   │   ├── CalendarView.tsx          # Month grid and daily agenda view
│   │   ├── CompletedWeekView.tsx     # Weekly completed assignments review
│   │   ├── DashboardSummary.tsx      # Quick stats, overdue alerts, and top priority tasks
│   │   ├── EditTaskModal.tsx         # Full-featured assignment editor dialog
│   │   ├── FullscreenTaskCreator.tsx # Step-by-step task creation wizard
│   │   ├── SettingsModal.tsx         # User preferences and backup management
│   │   └── TaskItem.tsx              # Interactive task card component
│   ├── utils/              # Helper utilities
│   │   ├── notifications.ts          # Web Notifications API integration
│   │   ├── sound.ts                  # Web Audio synthesizer effects
│   │   └── storage.ts                # LocalStorage management and tag history
│   ├── types.ts            # TypeScript interfaces and types
│   ├── App.tsx             # Main application container and state engine
│   ├── main.tsx            # React application entry point
│   └── index.css           # Global Tailwind CSS configuration
├── index.html              # HTML entry point
├── package.json            # Project manifest and scripts
├── tsconfig.json           # TypeScript configuration
└── vite.config.ts          # Vite build configuration
```

---

## License

This project is open-source and available under the [MIT License](LICENSE).
