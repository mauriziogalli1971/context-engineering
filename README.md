# Context Engineering (React + Vite)

A minimal chat UI that streams responses from OpenRouter and renders them progressively, with optional Markdown-to-HTML rendering.

## Features
- React 19 + Vite 7 for fast dev and HMR
- Streaming responses with incremental UI updates
- Optional Markdown rendering via marked
- Safe HTML rendering with DOMPurify (optional)
- ESLint configuration for React hooks and refresh

## Prerequisites
- Node.js 18+ (LTS recommended)
- An OpenRouter API key

## Setup
1) Clone and install dependencies:
```shell script
npm install
```


2) Configure environment variables:
- Create a .env file in the project root:
```dotenv
VITE_OPENROUTER_API_KEY=your_api_key_here
VITE_OPENROUTER_MODEL=openai/gpt-5-nano
```

Tip: keep .env out of version control.

3) Start the dev server:
```shell script
npm run dev
```

Then open the printed local URL in your browser.

## Scripts
- Dev server: npm run dev
- Production build: npm run build
- Preview production build: npm run preview
- Lint: npm run lint

## Project Structure
- public/ — static assets served as-is
- src/ — application source
    - main.jsx — app bootstrap
    - App.jsx — primary chat UI
    - js/openrouterService.js — OpenRouter client wrapper
    - css/, assets/ — styles and assets
- index.html — Vite entry HTML
- vite.config.js — Vite config
- eslint.config.js — ESLint config

## Streaming Pattern (overview)
- Submit user input and call the OpenRouter SDK.
- Consume an async stream of events.
- Append deltas to a live assistant message or buffer as needed.
- On completion, finalize/append to the message history.

## Markdown Rendering (optional)
If you want to render assistant output as HTML:
- Install packages:
```shell script
npm install marked dompurify
```

- Convert markdown to HTML with marked and sanitize with DOMPurify before using dangerouslySetInnerHTML.

## Environment & Secrets
- Never commit real API keys.
- Use .env for local development and environment variables in your deployment platform for production.

## Git Hygiene
Typical ignores:
- node_modules
- dist
- .vite
- .env

## Deployment
- Build:
```shell script
npm run build
```

- Serve files in dist/ with any static host (e.g., Netlify, Vercel, Nginx).

## Troubleshooting
- SDKValidationError “Invalid input”: ensure the model call receives a string (or supported array) for input, not an object.
- Empty UI while streaming: confirm state updates use functional setters and you render the in-progress content.
- Can’t see .git in IDE: enable showing dot files in your file explorer/IDE settings.

## License
MIT.