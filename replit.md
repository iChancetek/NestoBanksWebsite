# Overview

This is a complete full-stack music artist website for "Nesto Banks" built to market and sell music online. The application features a modern, sleek interface with music streaming capabilities, secure payment processing via Stripe, user authentication, video galleries, and an AI assistant for customer interaction. The platform allows users to preview tracks for 45 seconds before purchasing, manage their music library through a personal dashboard, and interact with an intelligent voice assistant that provides information about the artist.

## Current Status
✓ **Fully functional** - All core features implemented and working
✓ **Database configured** - PostgreSQL with all tables and sample data
✓ **Authentication ready** - Replit Auth integration complete
✓ **Payment system** - Stripe integration with secure checkout
✓ **Responsive design** - Mobile-first with dark/gold theme
✓ **AI Assistant** - Interactive chat with knowledge base

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system featuring gold/black color scheme
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **Forms**: React Hook Form with Zod validation via @hookform/resolvers

## Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for REST API endpoints
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Authentication**: Replit Auth with OpenID Connect integration and session management
- **Payment Processing**: Stripe integration for secure transactions
- **Development**: Hot module replacement with Vite in development mode

## Data Storage Solutions
- **Primary Database**: PostgreSQL hosted on Neon serverless platform
- **ORM**: Drizzle with migrations in `./migrations` directory
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **Schema Design**: Separate tables for users, tracks, purchases, videos, AI knowledge base, and sessions

## Authentication & Authorization
- **Provider**: Replit Auth with OAuth support (Google/Apple integration ready)
- **Session Management**: Express sessions with PostgreSQL storage
- **Security**: HTTPS-only cookies, CSRF protection, secure session handling
- **User Management**: Profile data storage with Stripe customer ID linking

## Key Features Implementation
- **Music Streaming**: 45-second preview system with automatic purchase prompts
- **Payment Flow**: Stripe Checkout integration with purchase history tracking
- **Video Gallery**: YouTube video embedding with responsive design
- **AI Assistant**: RAG-based voice assistant with speech-to-text capabilities
- **Responsive Design**: Mobile-first approach with adaptive layouts

# External Dependencies

## Payment Processing
- **Stripe**: Complete payment infrastructure including Stripe Elements for secure card processing
- **Integration**: Client-side Stripe.js and server-side Stripe API for payment intents

## Database & Hosting
- **Neon Database**: Serverless PostgreSQL with connection pooling
- **Replit Deployment**: Integrated development and hosting environment with custom domains

## Authentication Services
- **Replit Auth**: OpenID Connect authentication provider
- **Session Management**: PostgreSQL-backed session storage for scalability

## UI & Design System
- **Radix UI**: Comprehensive set of accessible, unstyled UI components
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide React**: Feather-inspired icon library
- **React Icons**: Extended icon library including social media icons

## Media & Content
- **Unsplash**: Stock photography for artist images and backgrounds
- **YouTube**: Video content embedding and gallery functionality
- **Web Speech API**: Browser-native speech recognition and synthesis for AI assistant

## Development Tools
- **TypeScript**: Type safety across full stack
- **Vite**: Fast development server and build tool with HMR
- **Drizzle Kit**: Database migration and schema management
- **ESBuild**: Fast JavaScript bundling for production builds