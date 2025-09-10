# Railway Control System

## Overview

This is a real-time Railway Control System for managing train operations, track monitoring, and providing AI-powered recommendations. The application provides a comprehensive dashboard for railway operators to monitor Section A-7, track train movements, manage alerts, and optimize operations through intelligent automation.

The system features live data visualization, what-if simulation capabilities, performance analytics, audit logging, and configurable settings. It's built as a modern web application with real-time WebSocket communication for immediate updates on train positions, alerts, and system recommendations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent design
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with schema-first approach
- **Real-time Communication**: WebSocket server for live updates
- **API Design**: RESTful endpoints with proper error handling
- **Development Setup**: Vite middleware integration for seamless full-stack development

### Data Storage Solutions
- **Primary Database**: PostgreSQL configured through Neon serverless connection
- **Schema Management**: Drizzle migrations with shared schema definitions
- **Data Models**: Comprehensive entities for trains, tracks, alerts, recommendations, audit logs, and settings
- **Storage Interface**: Abstract storage layer with in-memory implementation (ready for database integration)

### Real-time Features
- **WebSocket Integration**: Bidirectional communication for live updates
- **Event Broadcasting**: Automatic client updates for train movements, alerts, and recommendations
- **Connection Management**: Automatic reconnection with exponential backoff
- **Custom Hooks**: React hooks for WebSocket state management

### UI/UX Design System
- **Design Tokens**: CSS custom properties for consistent theming
- **Component Library**: Comprehensive set of reusable UI components
- **Dark Theme**: Railway control room optimized color scheme
- **Responsive Design**: Mobile-first approach with desktop optimization
- **Accessibility**: ARIA labels and keyboard navigation support

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting for production data persistence
- **Connection Pool**: Built-in connection management through @neondatabase/serverless

### Development Tools
- **Replit Integration**: Vite plugin for Replit-specific development features
- **TypeScript**: Full type checking across frontend, backend, and shared code
- **ESBuild**: Fast bundling for production server builds

### UI Framework Dependencies
- **Radix UI**: Headless component primitives for accessibility and behavior
- **Lucide Icons**: Comprehensive icon library for railway-specific iconography
- **Class Variance Authority**: Type-safe component variants
- **Tailwind Merge**: Intelligent CSS class merging

### Runtime Libraries
- **React Query**: Server state synchronization and caching
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime type validation and schema parsing
- **Date-fns**: Date manipulation and formatting utilities