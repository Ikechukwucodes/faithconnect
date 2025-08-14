# FaithMind Connect - Faith-Based Mental Health Platform

## Overview

FaithMind Connect is a comprehensive faith-based mental health platform that connects patients with licensed Christian psychologists for remote therapy sessions. The platform provides a secure, HIPAA-compliant environment for scheduling and conducting video/audio therapy sessions while integrating Biblical counseling principles with professional mental health care.

The application serves three primary user types: patients seeking faith-integrated therapy, licensed Christian psychologists providing services, and administrators managing verification and platform oversight.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent, accessible UI components
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for robust form management
- **Authentication**: Session-based authentication integrated with Replit's OIDC system

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for end-to-end type safety
- **Database ORM**: Drizzle ORM with PostgreSQL for type-safe database operations
- **Authentication**: Passport.js with OpenID Connect strategy for Replit authentication
- **Session Management**: Express sessions with PostgreSQL store for persistent login state
- **Password Security**: bcrypt for secure password hashing
- **API Design**: RESTful API architecture with proper error handling and validation

### Database Design
- **Primary Database**: PostgreSQL with Neon serverless hosting
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Data Models**: 
  - Users table for basic authentication (required by Replit Auth)
  - Patients table for patient profiles and mental health history
  - Psychologists table for therapist profiles and credentials
  - Applications table for psychologist verification workflow
  - Sessions table for appointment booking and management
  - Availability table for therapist scheduling

### Authentication & Authorization
- **Primary Auth**: Replit OIDC integration for seamless platform authentication
- **Session Storage**: PostgreSQL-backed sessions for secure state persistence
- **Role-Based Access**: User profiles determine access to patient, psychologist, or admin features
- **Security**: HTTPS enforcement, secure cookies, and HIPAA-compliant data handling

### Key Features Architecture
- **Patient Journey**: Registration → Health history capture → Therapist selection → Booking → Sessions
- **Psychologist Verification**: Profile creation → License submission → Biblical counseling assessment → Admin approval
- **Admin Dashboard**: Application review system with Biblical alignment evaluation tools
- **Video Sessions**: Placeholder interface for secure, encrypted therapy sessions (ready for WebRTC integration)
- **Payment Processing**: Placeholder payment modal (ready for Stripe integration)

## External Dependencies

### Core Technology Stack
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: Type-safe database ORM and query builder
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/***: Accessible, unstyled UI primitives for component library
- **react-hook-form**: Performant form library with validation
- **@hookform/resolvers**: Integration between React Hook Form and validation libraries
- **zod**: TypeScript-first schema validation
- **bcrypt**: Secure password hashing
- **passport**: Authentication middleware
- **openid-client**: OpenID Connect client for Replit authentication

### UI and Styling
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant management for components
- **clsx**: Conditional CSS class composition
- **lucide-react**: Icon library for consistent iconography

### Development and Build Tools
- **vite**: Fast build tool and development server
- **typescript**: Static type checking
- **tsx**: TypeScript execution for development
- **esbuild**: Fast bundler for production builds

### Authentication Integration
- **connect-pg-simple**: PostgreSQL session store for Express sessions
- **memoizee**: Function memoization for performance optimization

### Planned Integrations (MVP Ready)
- **Stripe**: Payment processing for therapy sessions
- **WebRTC or Twilio**: Video/audio communication for therapy sessions
- **SendGrid**: Email notifications and communications
- **Firebase Cloud Messaging**: Push notifications for mobile apps