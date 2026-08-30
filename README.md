# Mental Ease

Mental Ease is a mental health and wellbeing support platform that combines a modern web application with an AI-powered wellbeing coach. The platform gives users access to mood tracking, private journaling, educational resources, emergency support, and confidential chat-based counselling through a purpose-built AI assistant named Coach Mary.

The project is organised as a single repository containing both the frontend and backend components, making it straightforward to run locally and deploy to cloud platforms such as Vercel, Netlify, and Render.

## Features

- Secure user authentication with JSON Web Tokens and password recovery
- Mandatory privacy agreement flow to ensure informed user consent
- AI-powered wellbeing chat with Coach Mary, a custom-trained counselling assistant
- Mood tracking to help users monitor their emotional state over time
- Private journaling for personal reflections and daily notes
- Curated mental health resources library with detailed article views
- Emergency contacts and crisis support information
- User profile management with account details
- Multilingual interface support using internationalisation
- Responsive, accessible design built with React and Tailwind CSS

## Tech Stack

### Frontend

- React with Vite for fast builds and hot module replacement
- Tailwind CSS for utility-first styling
- React Router for client-side routing
- Recharts for data visualisation in the mood tracker
- i18n for internationalisation support

### Backend

- Node.js with Express
- JSON Web Tokens (JWT) for stateless authentication
- Bcrypt for password hashing
- File-based storage for user records
- Nodemailer for transactional email delivery

### AI Assistant

- Ollama custom model (Coach Mary) for conversational wellbeing support
- Hugging Face API integration for model inference

## Architecture

The application consists of two main parts:

1. **Frontend** - A single-page application served as static assets. The Vite development server proxies API requests to the backend, so no CORS configuration is needed during local development.
2. **Backend** - An Express server that exposes authentication endpoints, a protected chat endpoint, and serves the Coach Mary AI assistant. User records are persisted in a local JSON file by default.

The frontend proxy target is configurable, allowing the API to point at a locally running server or a deployed instance.

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm
- Ollama with the medgemma model if running Coach Mary locally

### Installation

1. Clone the repository:

```bash
git clone git@github.com:Tilux01/med-app-final.git
cd med-app-final
```

2. Install backend dependencies:

```bash
npm install
```

3. Start the backend server:

```bash
node index.js
```

The server runs on port 4000 by default.

4. Start the frontend development server:

```bash
npm run dev
```

5. Open the application at the URL printed by Vite, typically http://localhost:5173.

### Environment Variables

Create a `.env` file in the project root and configure the following variables:

| Variable    | Description                                          | Default               |
| ----------- | ---------------------------------------------------- | --------------------- |
| PORT        | Port on which the backend server listens             | 4000                  |
| JWT_SECRET  | Secret used to sign and verify JSON Web Tokens       | dev_secret_change_me  |
| HF_TOKEN    | Hugging Face API token for AI model inference        | (empty)               |

## API Endpoints

| Method | Endpoint                     | Description                            | Auth |
| ------ | ---------------------------- | -------------------------------------- | ---- |
| GET    | /api/health                  | Health check for the backend service   | No   |
| POST   | /api/auth/signup             | Register a new user account            | No   |
| POST   | /api/auth/signin             | Authenticate and receive a JWT         | No   |
| GET    | /api/auth/me                 | Return the current authenticated user  | Yes  |
| POST   | /api/auth/accept-privacy     | Record acceptance of the privacy terms | Yes  |
| POST   | /api/chat                    | Send a message to Coach Mary           | Yes  |

## Project Structure

```
.
├── dist/                 # Prebuilt production assets for the frontend
├── public/               # Static assets served by Vite
├── src/                  # React frontend source code
│   ├── api/              # API client helpers
│   ├── components/       # Reusable UI components
│   ├── context/          # React context providers (auth)
│   ├── data/             # Dummy and seed data
│   ├── features/         # Feature-specific components
│   ├── pages/            # Route-level page components
│   ├── styles/           # Global and component styles
│   ├── App.jsx           # Root application component
│   ├── i18n.js           # Internationalisation configuration
│   └── main.jsx          # Application entry point
├── chat.js               # Coach Mary chat router
├── index.js              # Backend entry point and API routes
├── mailer.js             # Email delivery helpers
├── Modelfile             # Ollama model definition for Coach Mary
├── users.json            # User records storage
├── vercel.json           # Vercel deployment configuration
├── netlify.toml          # Netlify deployment configuration
└── vite.config.js        # Vite build and dev server configuration
```

## Deployment

### Frontend

The frontend can be deployed as static files to Vercel or Netlify. Both deployment configurations are included in the repository:

- `vercel.json` for Vercel
- `netlify.toml` for Netlify

### Backend

The backend is a standard Node.js Express application and can be deployed to any Node-compatible hosting platform. The development proxy in `vite.config.js` references a Render-hosted backend and can be updated to point at your own deployment.

## Coach Mary

Coach Mary is a custom AI wellbeing coach defined in the `Modelfile` using Ollama. The model is configured to respond with concise, empathetic, and supportive messages, to avoid generic AI disclaimers, and to gently recommend professional care when a situation may be serious. The chat router includes keyword-based safeguards to keep conversations focused on mental health and wellbeing topics.

## Important Note

Mental Ease is a support tool and is not a substitute for professional medical care. In an emergency, always contact your local emergency services or a qualified healthcare professional.

## License

All rights reserved. This project is provided for educational and personal use.
