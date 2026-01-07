# replit.md

## Overview

This is an **Asset Management Portal** - a full-stack web application for tracking and managing organizational assets like laptops, desktops, monitors, and mobile devices. The system provides dashboard analytics, asset inventory management, master data configuration, and planning workflows including need assessments and asset requests.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state caching and synchronization
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom enterprise theme (dark blue sidebar, professional color palette)
- **Forms**: React Hook Form with Zod validation via @hookform/resolvers
- **Charts**: Recharts for dashboard visualizations

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript (ESM modules)
- **API Pattern**: RESTful endpoints defined in `shared/routes.ts` with Zod schemas for input validation
- **Build**: Vite for frontend, esbuild for server bundling
- **Development**: Hot module replacement via Vite dev server proxied through Express

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: Defined in `shared/schema.ts` using Drizzle's pgTable definitions
- **Migrations**: Drizzle Kit for schema migrations (`db:push` command)
- **Validation**: drizzle-zod generates Zod schemas from database tables

### Project Structure
```
├── client/           # React frontend
│   └── src/
│       ├── components/   # UI components (Layout, Sidebar, shadcn/ui)
│       ├── hooks/        # Custom React hooks (use-assets, use-master-data)
│       ├── pages/        # Route pages (Dashboard, AssetList, CreateAsset)
│       └── lib/          # Utilities (queryClient, utils)
├── server/           # Express backend
│   ├── index.ts      # Server entry point
│   ├── routes.ts     # API route handlers
│   ├── storage.ts    # Database access layer
│   └── db.ts         # Database connection
├── shared/           # Shared code between client/server
│   ├── schema.ts     # Drizzle database schema
│   └── routes.ts     # API route definitions with Zod schemas
└── migrations/       # Database migrations
```

### Key Design Patterns
- **Shared API Contracts**: Route definitions and Zod schemas in `shared/routes.ts` ensure type safety across client and server
- **Generic CRUD Hooks**: `use-master-data.ts` provides a factory function for creating list/create hooks for reference data entities
- **Generic Master Data Page**: `GenericMasterData.tsx` component handles CRUD UI for any reference data type
- **Storage Interface**: `IStorage` interface in `storage.ts` abstracts database operations

## External Dependencies

### Database
- **PostgreSQL**: Primary database (connection via `DATABASE_URL` environment variable)
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### Key NPM Packages
- **drizzle-orm / drizzle-kit**: Database ORM and migration tooling
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Accessible UI primitives (accordion, dialog, dropdown, tabs, etc.)
- **recharts**: Dashboard charting library
- **react-hook-form**: Form state management
- **zod**: Schema validation
- **date-fns**: Date formatting utilities
- **wouter**: Client-side routing

### Development Tools
- **Vite**: Frontend bundler with HMR
- **esbuild**: Server bundler for production
- **tsx**: TypeScript execution for development