# Project Architecture & Constraints

## 🚀 Tech Stack
- **Framework**: React 19 (Web)
- **Built Tool**: Vite 8
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Routing**: React Router v7
- **HTTP Client**: Axios (with centralized instance in `src/api/axios.instance.ts`)

## 📦 Getting Started

### Installation
```bash
npm install
```

### Running for Development
```bash
npm run dev
```

### Building for Production
```bash
npm run build
```

## 📂 Project Structure
```text
Graduation-Project-Web/
├── src/
│   ├── api/            # Axios instance and API configurations
│   ├── assets/         # Static assets (images, fonts, raw styles)
│   ├── components/     # Reusable UI components
│   ├── layouts/        # Global layout components
│   ├── pages/          # Feature-based pages and logic
│   ├── routes/         # React Router configuration
│   ├── services/       # API call functions (business logic)
│   ├── types/          # Global interfaces and DTOs
│   ├── utils/          # Shared utility functions
│   ├── App.tsx         # Root component
│   └── main.tsx        # Entry point
```

## 🛠 Features Configured
- **React Router**: Declarative routing system.
- **Axios**: Ready for backend integration via services.
- **Tailwind v4**: Native Vite plugin integration.

## 📝 Coding Standards
- **Components**: Use Functional Components with React Hooks.
- **TypeScript**: 
  - Mandatory types for all component props.
  - API responses must have interfaces in `src/types`.
- **API Interaction**: 
  - Use services in `src/services/` for fetching data.
  - Centralized logic in `src/api/axios.instance.ts`.

## ⚙️ Core Business Logic (Exam Generation)
Every exam generation must follow a 5-step pipeline:
1. **Retrieval**: Pulling relevant content from the knowledge base.
2. **Generation**: AI-driven question creation.
3. **Validation**: Automated checks for accuracy.
4. **Reranking**: Sorting based on difficulty/variety.
5. **Assembly**: Final packaging into the Exam format.

## 📊 Data Schemas
- **Question**: `id`, `stem`, `choices` (array), `answer`, `explanation`, `difficulty_score`, `bloom_level`.
- **Exam Status**: `draft`, `generating`, `ready`, `failed`.

## 🎨 Design System
- **Grid**: 8px (Tailwind units: `p-2`, `m-4` = 8px, 16px).
- **Colors**: Primary Blue (`#0056D2`).
- **Typography**: `Be Vietnam Pro`.
- **UI Constraints**: Buttons must be 48px height (`h-12`).