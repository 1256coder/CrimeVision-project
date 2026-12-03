# Crime Analysis System - Frontend

Welcome to the frontend of the Crime Analysis System! This project is a web application built with React and Vite, designed to help visualize, analyze, and predict crime trends. It offers features for both law enforcement personnel and the public, with a focus on data-driven insights and community engagement.

**Note:** The original `README.md` in this project is the default template from Vite. This README provides a comprehensive overview of the actual project.

## Table of Contents

1.  [Project Overview](#project-overview)
2.  [Features](#features)
3.  [Technologies Used](#technologies-used)
4.  [Project Structure](#project-structure)
5.  [Core React Concepts Implemented](#core-react-concepts-implemented)
    *   [React Hooks](#react-hooks)
    *   [State Management](#state-management)
    *   [Components](#components)
    *   [API Interaction (Axios)](#api-interaction-axios)
    *   [Asynchronous Operations](#asynchronous-operations)
6.  [Setup and Installation](#setup-and-installation)
7.  [Key Components Explained](#key-components-explained)
8.  [Styling and UI](#styling-and-ui)
9.  [Backend Dependency](#backend-dependency)
10. [Available Scripts](#available-scripts)
11. [Potential Future Enhancements](#potential-future-enhancements)

## Project Overview

The Crime Analysis System is a sophisticated platform aimed at providing tools for effective crime analysis and prediction. It features a role-based system catering to different user needs:
*   **Public Users**: Can view general crime statistics, safe path navigation, and basic predictions.
*   **Official Users (Law Enforcement)**: Have access to advanced analytics, data management capabilities, detailed hotspot predictions, community report management, and comprehensive crime prediction insights.

The application emphasizes a modern, interactive user experience with dynamic data visualizations and a responsive design.

## Features

The system boasts a rich set of features:

*   **Authentication**: Secure Login (`LoginPage.jsx`) and Registration (`RegistrationPage.jsx`) powered by Supabase.
*   **Role-Based Access Control (RBAC)**: Differentiated dashboards and feature access for 'public' and 'official' users (managed via `AuthContext.jsx` and `ProtectedRoute.jsx`).
*   **Interactive Dashboard (`Dashboard.jsx`, `CardsGrid.jsx`)**:
    *   A central hub with dynamic cards for easy navigation to various modules.
    *   Quick filters and summary statistics for at-a-glance information.
*   **Advanced Mapping (`HotspotPredictionPage.jsx`, `SafestPathPage.jsx`)**:
    *   **Hotspot Prediction**: Visualizes crime locations, police stations, and geographical area boundaries using Leaflet. Includes a heatmap layer for crime density.
    *   **Safest Path Navigation**: Calculates and displays the safest route between two user-selected points, considering crime data.
    *   **Location Tools**: Components like `LocationPicker.jsx` (address search), `LocationSelector.jsx` (map click selection), and `AreaSelector.jsx` (map-based polygon selection) enhance user interaction with maps.
*   **Data Management (`DataManagementPage.jsx`)**:
    *   Comprehensive CRUD (Create, Read, Update, Delete) operations for 'crimes', 'criminals', 'victims', and 'police stations' (primarily for official users).
    *   Utilizes specialized forms like `CrimeForm.jsx`, `RecordForm.jsx`, and `StationForm.jsx`.
    *   Features an interactive table view with inline editing and deletion capabilities.
*   **Community Reports (`CommunityReportsPage.jsx`)**:
    *   Allows users to create, view, and interact with community-submitted safety reports.
    *   Supports image uploads, tagging, anonymous posting, and a threaded commenting system with likes.
*   **Analytics Dashboard (`AnalyticsPage.jsx`)**:
    *   Presents crime data through various charts (Bar, Pie, Line, Area, Scatter) using Recharts.
    *   Includes summary cards, date range filtering, and data export functionality.
    *   Detailed analysis of crimes by type, area, trends over time, time-of-day distribution, comparison of crimes vs. arrests, victim/criminal age demographics, and area-crime correlations.
*   **AI Crime Prediction (`CrimePredictionPage.jsx`)**:
    *   Integrates with a backend AI service (`predictionService.js`) to fetch and display predictive crime analytics.
    *   Highlights high-risk areas, predicts crime times, identifies emerging trends, and offers AI-driven recommendations and pattern analysis.
    *   Supports fetching both cached and fresh prediction data.
*   **Theming (`ThemeContext.jsx`)**:
    *   User-selectable Dark and Light themes, enhancing accessibility and user preference.
    *   Theme preferences are persisted in `localStorage`.
*   **Rich User Interface (UI) & User Experience (UX)**:
    *   Fully responsive design built with Tailwind CSS.
    *   A suite of custom UI components (`src/components/ui/`) provide engaging visual effects like 3D Card Effects, Aurora Backgrounds, Text Animations (Blur, Shiny, Split), Click Sparks, Image Comparison Sliders, Liquid Chrome effects, and Spotlight Cards.
    *   Clear loading states and user-friendly error handling.

## Technologies Used

*   **Frontend Framework**: React 19
*   **Build Tool**: Vite
*   **Routing**: React Router DOM v7
*   **HTTP Client**: Axios (for API communication)
*   **Authentication & BaaS**: Supabase (using `supabase-js`)
*   **Mapping**:
    *   Leaflet
    *   React-Leaflet (React components for Leaflet)
    *   Leaflet.heat (for generating heatmaps)
*   **Charting**: Recharts
*   **Styling**:
    *   Tailwind CSS (utility-first CSS framework)
    *   PostCSS & Autoprefixer
    *   Custom CSS (`App.css`, `index.css`) for global styles and theming.
*   **UI Enhancements & Animations**:
    *   Motion One (`motion/react`) and Framer Motion (for animations)
    *   OGL (for WebGL-based effects like Aurora and LiquidChrome)
    *   Lucide React (for icons)
*   **Linting**: ESLint
*   **State Management**:
    *   React Context API (for `AuthContext` and `ThemeContext`)
    *   Local component state (`useState` hook)
*   **Utility Libraries**: `tailwind-merge`, `clsx` (combined in `cn` utility function)

## Project Structure

The project follows a standard Vite + React structure, organized for clarity and maintainability:

└── abdullah-naeem-gh-crime_analysis_system/
├── README.md # This file
├── index.html # HTML entry point
├── package.json # Project dependencies and scripts
├── vite.config.js # Vite configuration
├── tailwind.config.js # Tailwind CSS configuration
├── postcss.config.js # PostCSS configuration
├── eslint.config.js # ESLint configuration
└── src/
├── App.css # Global application styles
├── App.jsx # Main application component (routing, context providers)
├── index.css # Tailwind directives, global styles, theme variables
├── main.jsx # Application entry point
├── components/ # Reusable components
│ ├── AreaSelector.jsx
│ ├── CardsGrid.jsx # Dashboard layout
│ ├── CrimeForm.jsx
│ ├── LocationPicker.jsx
│ ├── LocationSelector.jsx
│ ├── LogoutButton.jsx
│ ├── Navbar.jsx
│ ├── ProtectedRoute.jsx # Handles role-based access
│ ├── RecordForm.jsx
│ ├── Sidebar.jsx # (Consider integrating or removing if Navbar is primary)
│ ├── StationForm.jsx
│ ├── lib/
│ │ └── util.jsx # cn utility function
│ └── ui/ # Advanced/decorative UI components
│ ├── 3DCardEffect.jsx
│ ├── Aurora.jsx
│ ├── ... (many other UI effect components)
├── context/ # React Context for global state
│ ├── AuthContext.jsx # Authentication state and logic
│ └── ThemeContext.jsx # Theme (dark/light) state and logic
├── images/ # Static image assets
├── lib/ # Utility functions (Note: util.js and utils.js might be redundant)
│ ├── util.js
│ └── utils.js
├── pages/ # Top-level page components
│ ├── AnalyticsPage.jsx
│ ├── CommunityReportsPage.jsx
│ ├── CrimePredictionPage.jsx
│ ├── Dashboard.jsx
│ ├── DataManagementPage.jsx
│ ├── HotspotPredictionPage.jsx
│ ├── LandingPage.jsx
│ ├── LoginPage.jsx
│ ├── RegistrationPage.jsx
│ └── SafestPathPage.jsx
└── services/ # API service integrations
└── predictionService.js # Service for AI predictions
└── utils/ # (Expected: SupabaseClient.js for Supabase setup)


## Core React Concepts Implemented

This project leverages several core React concepts to build a modern and efficient application:

### React Hooks
*   **`useState`**: Manages local component state for things like form inputs, UI toggles (e.g., modals, password visibility), fetched data, and loading indicators.
*   **`useEffect`**: Handles side effects. Extensively used for fetching data when a component mounts or when certain dependencies (like date filters) change. Also used for setting up and tearing down event listeners or subscriptions.
*   **`useContext`**: Provides access to global state managed by `AuthContext` (for user authentication and role) and `ThemeContext` (for dark/light mode).
*   **`useRef`**: Used for accessing DOM elements directly (e.g., `navContainerRef` in `Navbar.jsx` for measuring element positions, `fileInputRef` in `CommunityReportsPage.jsx`) or for storing mutable values that don't trigger re-renders.
*   **`useNavigate` (from React Router)**: Enables programmatic navigation between different pages/routes.
*   **`useLocation` (from React Router)**: Provides access to the current URL's location object, used in `ProtectedRoute.jsx` for path-specific logic and in `Navbar.jsx` to highlight the active link.
*   **`useCallback`**: Used in `Navbar.jsx` to memoize the `isActive` function, preventing unnecessary re-creations on re-renders.
*   **Custom Hooks**: `useAuth()` is a custom hook simplifying access to the `AuthContext`.

### State Management
*   **Local State**: Primarily managed using the `useState` hook within individual components. This is suitable for state that is specific to a single component or a small part of the UI.
*   **Global State (Context API)**:
    *   `AuthContext.jsx`: Centralizes authentication logic. It keeps track of the current user, their role ('public' or 'official'), and authentication loading status. It exposes `login` and `logout` functions to the rest of the application.
    *   `ThemeContext.jsx`: Manages the application's theme (dark or light mode). It provides the current theme status and a `toggleTheme` function.

### Components
*   **Functional Components**: The entire application is built using functional components, embracing the hooks paradigm.
*   **Presentational (UI) Components**: Located in `src/components/ui/`, these components are focused on visual presentation and user interaction effects (e.g., `Aurora.jsx`, `ShinyText.jsx`). They often receive data and callbacks via props.
*   **Container/Logic Components**: Pages within `src/pages/` often serve as container components. They are responsible for fetching data, managing page-specific state, and composing various UI components to build the view.
*   **Reusable Components**: Common UI elements like `Navbar.jsx`, form components (`CrimeForm.jsx`, `RecordForm.jsx`), and map-related selectors (`AreaSelector.jsx`, `LocationPicker.jsx`) are designed for reuse across different parts of the application.
*   **Protected Routes (`ProtectedRoute.jsx`)**: This higher-order component wraps routes to enforce authentication and role-based access, redirecting users if they don't meet the criteria.

### API Interaction (Axios)
The application uses Axios for making HTTP requests to a backend API:
*   **Configuration**: A base URL (`API_BASE_URL = 'http://localhost:3000/api'`) is defined (often within components or services) for API endpoints.
*   **Data Fetching (`GET`)**: Used in pages like `DataManagementPage.jsx` and `AnalyticsPage.jsx` to retrieve data.
*   **Data Submission (`POST`, `PUT`)**: Used for creating new records (e.g., `CrimeForm.jsx`, `CommunityReportsPage.jsx`) or updating existing ones (`DataManagementPage.jsx`).
*   **Data Deletion (`DELETE`)**: Implemented in `DataManagementPage.jsx` for removing records.
*   **Error Handling**: `try...catch` blocks are standard for managing API errors, typically updating the UI with an error message via component state.
*   **Service Layer**: `src/services/predictionService.js` abstracts the API calls related to AI predictions, promoting cleaner component code.

### Asynchronous Operations
*   **`async/await`**: This syntax is used extensively to handle promises returned by Axios API calls and Supabase client methods, making asynchronous code more readable and manageable.
*   **Promises**: `Promise.all` is used in `AnalyticsPage.jsx` to fetch data for multiple analytical charts concurrently, improving loading performance.
*   **Loading States**: Components frequently use `isLoading` boolean state variables to display loading indicators (spinners, messages) to the user while asynchronous operations (like data fetching or form submissions) are in progress.

## Setup and Installation

To get the frontend running locally, follow these steps:

1.  **Prerequisites**:
    *   Node.js (LTS version recommended, e.g., v18.x or v20.x)
    *   npm (comes with Node.js) or yarn

2.  **Clone the Repository**:
    ```bash
    git clone <your-repository-url>
    cd crime-analysis-system # Or your project directory name
    ```

3.  **Install Dependencies**:
    ```bash
    npm install
    # or
    # yarn install
    ```

4.  **Set Up Environment Variables**:
    Create a `.env` file in the root of your project directory. This file will store your Supabase credentials and other environment-specific settings. The `dotenv` package is included to load these variables.
    ```env
    VITE_SUPABASE_URL=your_supabase_project_url
    VITE_SUPABASE_ANON_KEY=your_supabase_public_anon_key
    ```
    Replace `your_supabase_project_url` and `your_supabase_public_anon_key` with your actual Supabase project URL and anon key. You can find these in your Supabase project settings.

    *(Note: The Supabase client setup is expected to be in `src/utils/SupabaseClient.js`, which should use `import.meta.env.VITE_SUPABASE_URL` and `import.meta.env.VITE_SUPABASE_ANON_KEY` to access these variables.)*

5.  **Backend Server**:
    This frontend application requires a backend API to be running. The API base URL is currently hardcoded in various files as `http://localhost:3000/api`. Ensure your backend server is running on this address and port.

6.  **Run the Development Server**:
    ```bash
    npm run dev
    # or
    # yarn dev
    ```
    The application will typically start on `http://localhost:4000` (as configured in `vite.config.js`).

## Key Components Explained

*   **`App.jsx`**: The root component that orchestrates the entire application. It sets up global context providers (`ThemeProvider`, `AuthProvider`) and defines all application routes (public, protected, and role-specific) using React Router DOM.
*   **`AuthContext.jsx`**: Manages all aspects of user authentication. It interacts with Supabase for sign-up, login, and session management. It provides the user's authentication status, user data, and role ('public' or 'official') to the application via the `useAuth` custom hook.
*   **`DataManagementPage.jsx`**: A cornerstone for 'official' users, this page provides a dynamic interface for CRUD (Create, Read, Update, Delete) operations on various data tables like crimes, criminals, victims, and police stations. It employs form components (`CrimeForm.jsx`, `RecordForm.jsx`, `StationForm.jsx`) for data input and modification.
*   **`HotspotPredictionPage.jsx` & `SafestPathPage.jsx`**: These pages demonstrate powerful map integrations using `React-Leaflet`. `HotspotPredictionPage` visualizes crime incidents, police station locations, and geographical area boundaries, including a heatmap of crime density. `SafestPathPage` allows users to find the safest route between two points based on historical crime data.
*   **`CrimePredictionPage.jsx`**: This page showcases the AI capabilities of the system. It fetches and displays complex crime predictions from a backend service (managed by `predictionService.js`), including risk assessments for areas, predicted crime times, emerging trends, and actionable AI-driven recommendations. It also handles logic for displaying cached versus freshly generated predictions.
*   **`CardsGrid.jsx`**: Serves as the main user interface for the dashboard. It presents a grid of interactive cards that navigate to different modules. The visibility of certain cards (like 'Data Management') is dynamically controlled based on the authenticated user's role. It also incorporates subtle mouse-move effects for enhanced user engagement.
*   **`Navbar.jsx`**: Provides consistent navigation across the protected areas of the application. It includes links to major sections, a theme toggle switch (dark/light mode), and dynamically highlights the active page.

## Styling and UI

*   **Tailwind CSS**: The project heavily relies on Tailwind CSS for its utility-first styling approach. Configuration can be found in `tailwind.config.js`.
*   **Custom CSS**:
    *   `src/index.css`: Contains Tailwind base directives, custom global styles, and importantly, the definitions for dark and light theme variables and overrides.
    *   `src/App.css`: Includes additional global styles and specific styles for UI elements like glassmorphism effects.
*   **Theming**: A robust theme-switching mechanism is implemented using `ThemeContext`. `main.jsx` applies either a `dark-mode` or `light-mode` class to the `<html>` element based on the context, allowing CSS variables and Tailwind's dark mode variants to style the application accordingly.
*   **UI Components (`src/components/ui/`)**: A significant collection of advanced UI components are used to create a visually rich and interactive experience. These include WebGL-powered backgrounds (`Aurora.jsx`, `LiquidChrome.jsx`), animated text effects (`BlurText.jsx`, `ShinyText.jsx`, `SplitText.jsx`), interactive cards (`3DCardEffect.jsx`, `SpotLightCard.jsx`), and more.

## Backend Dependency

**Crucial**: This frontend application is designed to work with a separate backend API. The API is expected to be running at `http://localhost:3000/api`. Most features, including data fetching for analytics, data management, community reports, crime predictions, and safest path calculations, will not function without this backend.

## Available Scripts

In the project directory, you can run:

*   `npm run dev`: Runs the app in development mode. Open [http://localhost:4000](http://localhost:4000) to view it in the browser.
*   `npm run build`: Builds the app for production to the `dist` folder.
*   `npm run lint`: Lints the project files using ESLint to check for code quality and style issues.
*   `npm run preview`: Serves the production build locally to preview it.

## Potential Future Enhancements

*   **Internationalization (i18n)**: Add support for multiple languages.
*   **Real-time Updates**: Implement WebSockets for real-time notifications or data updates.
*   **Advanced Filtering and Sorting**: Enhance data tables with more complex filtering and sorting options.
*   **User Profile Management**: Allow users to update their profile information.
*   **Test Coverage**: Introduce unit and integration tests using libraries like Jest and React Testing Library.
*   **Optimize `src/lib/util.js` and `src/lib/utils.js`**: These files appear to contain similar `cn` utility functions; consolidate if they are identical.
*   **Centralize API Configuration**: Move `API_BASE_URL` to the `.env` file or a dedicated configuration file instead of hardcoding it in multiple places.
*   **Refine `Sidebar.jsx`**: The `Sidebar.jsx` component exists but doesn't seem to be actively used in the main navigation flow, which is handled by `Navbar.jsx`. Consider integrating it more deeply or removing it if deprecated.
