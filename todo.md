# Job Application Tracker - TODO

## Core Features

- [x] Database schema for agencies, resume, applications, and generated profiles
- [x] Agency management (CRUD operations)
- [x] Resume profile management (editable fields)
- [x] Application tracking with status updates
- [x] Automated profile generation for each agency using AI
- [x] Dashboard with application statistics
- [x] Agency list view with complete information
- [x] Application list view with filtering and sorting
- [x] Profile generation history tracking
- [x] Export generated profiles functionality

## Backend Implementation

- [x] tRPC procedures for agency operations (create, read, update, delete, list)
- [x] tRPC procedures for resume operations (get, update)
- [x] tRPC procedures for application operations (create, read, update, delete, list)
- [x] tRPC procedure for AI profile generation
- [x] Database query helpers for all entities

## Frontend Implementation

- [x] Dashboard layout with sidebar navigation
- [x] Home/Dashboard page with statistics
- [x] Agencies page with list and detail views
- [x] Resume page with editable form
- [x] Applications page with list and tracking
- [x] Profile generation interface
- [x] Application status management UI
- [x] Responsive design for mobile devices

## Testing & Deployment

- [x] Test all CRUD operations
- [x] Test AI profile generation
- [x] Verify data persistence
- [x] Create checkpoint for deployment

## New Features (Enhancement Phase)

- [x] Parse and structure 30 agencies from uploaded list
- [x] Create database seed script to import agencies
- [x] Add bulk import API endpoint (CSV/JSON)
- [x] Build bulk import UI component
- [x] Add email sending functionality
- [x] Create email tracking table in database
- [x] Add email history and status tracking
- [x] Build email sending UI in profiles page
- [x] Test bulk import with CSV/JSON files
- [x] Test email sending and tracking

## Advanced Features (Phase 3)

### Calendar Integration
- [x] Add calendar events table to database
- [x] Create API endpoints for calendar operations
- [x] Implement follow-up reminder system
- [x] Build calendar view UI component
- [ ] Add Google Calendar export functionality

### Analytics Dashboard
- [x] Create analytics query helpers
- [x] Add chart library (recharts)
- [x] Build success rate by tier chart
- [x] Build application timeline chart
- [x] Build conversion funnel visualization
- [x] Add average response time metrics

### Document Management
- [x] Add documents table to database
- [x] Implement S3 upload functionality
- [x] Create document upload API endpoints
- [x] Build document upload UI
- [x] Add document list view per application
- [x] Implement document download/preview

## Quick Access Features

- [x] Seed database with all 30 agencies
- [x] Create agency directory page with searchable dropdown
- [x] Add quick access dropdown in navigation

## Resume Profile Setup

- [x] Extract user's professional information from uploaded document
- [x] Create resume seed script with user's data
- [x] Populate resume in database
- [ ] Format and enhance resume content for professionalism
- [ ] Update resume with structured information

## Bulk Profile Generation

- [x] Create script to generate profiles for all 30 agencies
- [x] Use AI to tailor each profile to agency specialties
- [x] Save all generated profiles to database

## Design Update

- [x] Update global CSS theme to vanilla coffee yellow
- [x] Apply light black text throughout
- [x] Add blue accent colors for interactive elements

## Bug Fixes

- [x] Fix email validation error in recipientEmail field
- [x] Update email validation schema
- [x] Test email sending functionality
