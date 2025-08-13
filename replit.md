# Overview

This is a complete full-stack music artist website for "Nesto Banks" built to market and sell music online. The application features a modern, sleek interface with music streaming capabilities, secure payment processing via Stripe, user authentication, video galleries, and an AI assistant for customer interaction. The platform allows users to preview tracks for 45 seconds before purchasing, manage their music library through a personal dashboard, and interact with an intelligent voice assistant that provides information about the artist.

**Latest Update (Aug 13, 2025):** Enhanced AI assistant with comprehensive knowledge base covering all website pages. AI now provides detailed, contextual responses about the About page (Nesto's biography from Bronx to Southern roots), Music page (track details, pricing, features), and Videos page (authentic YouTube content gallery). Added "The Southern Soul Version of Everybody" ($2.99) with full-track playbook capability. Music player now distinguishes between preview and full tracks, with enhanced mobile compatibility. **Deployment Issue:** Changes not reflecting in production despite successful builds - investigating autoscale deployment caching.

## Current Status
✓ **Production Ready** - All core features fully functional in live environment
✓ **Authentication System** - Complete branded login flow with Replit Auth backend
✓ **Database Active** - PostgreSQL with all tables, users, and sessions working
✓ **Payment System** - Stripe integration with secure checkout and purchase history
✓ **User Accounts** - Complete system with playlists, favorites, and listening history
✓ **YouTube Integration** - Channel linking and personalized recommendations
✓ **Enhanced Dashboard** - Tabbed interface for library, playlists, favorites, and stats
✓ **Responsive Design** - Mobile-first with dark/gold theme
✓ **AI Assistant** - Interactive chat with comprehensive knowledge base
✓ **Branded Authentication** - Custom login pages with consistent Nesto Banks styling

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
- **Schema Design**: Comprehensive tables for users (with preferences), tracks, purchases, videos, playlists, playlist-tracks, favorites, listening history, AI knowledge base, and sessions
- **User Data**: Extended user profiles with YouTube integration, subscription status, and music preferences
- **Playlist System**: Full playlist management with public/private options and track organization
- **Analytics**: Listening history tracking with statistics and usage patterns

## Authentication & Authorization
- **Provider**: Replit Auth with OAuth support (Google/Apple integration ready)
- **Session Management**: Express sessions with PostgreSQL storage
- **Security**: HTTPS-only cookies, CSRF protection, secure session handling
- **User Management**: Profile data storage with Stripe customer ID linking

## Key Features Implementation
- **Music Streaming**: 45-second preview system with automatic purchase prompts
- **Payment Flow**: Stripe Checkout integration with comprehensive purchase history tracking
- **User Dashboard**: Multi-tab interface with Library, Playlists, Favorites, and Statistics
- **Playlist Management**: Create, organize, and manage custom music playlists
- **Favorites System**: Like and save tracks/videos for quick access
- **Listening Analytics**: Track playback history and generate usage statistics
- **YouTube Integration**: Link YouTube channels for personalized recommendations
- **Video Gallery**: YouTube video embedding with responsive design
- **AI Assistant**: RAG-based voice assistant with comprehensive knowledge base
- **Account Security**: Encrypted user data with secure session management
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