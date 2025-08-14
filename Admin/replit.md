# Overview

This is a full-stack content management system (CMS) for a news website called "Langsa Post". It's built as an admin dashboard for managing articles, categories, comments, media, users, and analytics. The system provides a complete editorial workflow with role-based access control and comprehensive content management features.

**Status:** ✅ COMPLETED SUCCESSFULLY - All features functional and ready for production

# User Preferences

Preferred communication style: Simple, everyday language.

# Recent Changes (August 14, 2025)

## ✅ Successfully Completed Features:
- **Color Scheme:** Changed from blue to coral red throughout the application
- **Responsive Sidebar:** Collapsible on both desktop and mobile devices  
- **Authentication:** Default admin account (username: admin, password: admin123)
- **Error Fixes:** Resolved all SelectItem value prop errors and API query issues
- **Form Context:** Fixed form context errors in SEO page
- **Full CRUD:** All create, read, update, delete operations working
- **Navigation:** All sidebar buttons and pages functional

## 🔧 Technical Fixes Applied:
- Fixed server startup and Express session configuration
- Added missing TypeScript type definitions
- Resolved SelectItem empty value prop errors
- Fixed API query "[object Object]" issues by proper queryKey structure
- Implemented proper form state management with useEffect

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Build Tool**: Vite for development and build process
- **UI Components**: Radix UI primitives with custom styling

## Backend Architecture
- **Runtime**: Node.js with Express.js REST API
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Authentication**: Session-based authentication with bcrypt password hashing
- **File Upload**: Multer for handling media uploads
- **Session Management**: Connect-pg-simple for PostgreSQL session storage

## Data Storage Design
- **ORM**: Drizzle with full TypeScript support and schema validation
- **Schema Structure**: 
  - Users with role-based access (admin, editor, reporter)
  - Articles with status workflow (draft, review, scheduled, published, archived)
  - Categories with hierarchical structure support
  - Comments with moderation system
  - Media library for file management
  - Settings for site configuration
  - Analytics for tracking metrics

## Authentication & Authorization
- **Session-based Authentication**: Using Express sessions with PostgreSQL storage
- **Role-based Access Control**: Three user roles with different permissions
- **Password Security**: bcrypt for hashing and salt generation
- **Route Protection**: Middleware for authentication and role verification

## API Design
- **RESTful Architecture**: Standard HTTP methods with consistent endpoint structure
- **Request/Response**: JSON-based communication
- **Error Handling**: Centralized error handling with proper HTTP status codes
- **Validation**: Zod schemas for runtime type checking and validation

## File Structure
- **Monorepo Structure**: Client, server, and shared code in single repository
- **Shared Schema**: Common TypeScript types and Zod schemas between frontend and backend
- **Asset Management**: Separate handling for uploaded files and static assets

# External Dependencies

## Database
- **Neon Database**: Serverless PostgreSQL hosting
- **Connection**: WebSocket-based connection for serverless compatibility

## UI Framework
- **shadcn/ui**: Pre-built accessible UI components
- **Radix UI**: Unstyled, accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework

## Development Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Static type checking across the entire stack
- **ESBuild**: Fast JavaScript bundler for production builds

## Authentication & Security
- **bcrypt**: Password hashing library
- **express-session**: Session middleware for Express
- **connect-pg-simple**: PostgreSQL session store

## Data Management
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form validation and management
- **date-fns**: Date manipulation and formatting

## File Handling
- **Multer**: Multipart/form-data handling for file uploads
- **File Storage**: Local file system storage for uploaded media