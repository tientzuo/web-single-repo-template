# Profile/Settings Page Implementation

This document describes the implementation of a user Profile/Settings page accessible from the user dropdown menu.

---

## 📋 Status

**Current Status: Not Implemented**

**Completion Date:** [To be completed]

---

## Table of Contents

1. [Overview](#overview)
2. [Requirements](#requirements)
3. [User Interface](#user-interface)
4. [API Endpoints](#api-endpoints)
5. [Data Model](#data-model)
6. [Implementation Details](#implementation-details)
7. [User Flows](#user-flows)
8. [Implementation Tasks](#implementation-tasks)

---

## Overview

The Profile/Settings page allows users to view and edit their account information. This page will be accessible from the user dropdown menu in the navigation bar.

**Key Features**:
- View user profile information (name, email, etc.)
- Edit basic user fields (name)
- Accessible from user dropdown menu

---

## Requirements

### Minimum Requirements

1. **Page Implementation**
   - Create a new Profile/Settings page at `/profile`
   - Page should be accessible from the user dropdown menu
   - Page should require authentication

2. **User Profile Editing**
   - Display current user information (name, email)
   - Allow editing of basic fields (name)
   - Email should be displayed but may be read-only (tied to authentication)
   - Form validation and error handling
   - Success feedback on save

3. **Navigation Integration**
   - Update UserMenu component to link to Profile/Settings page
   - Replace the "Profile / Settings" button's placeholder functionality with actual navigation


---

## User Interface

### Page Layout

The Profile/Settings page should follow the standard page layout with:

- **Page Header**
  - Title: "Profile & Settings"
  - Subtitle: Brief description

- **Profile Information Section**
  - User profile form
  - Fields: Name (editable), Email (display only)
  - Save button
  - Success/error messages

### Design Guidelines

- Follow existing design patterns from the application
- Use consistent fonts and color scheme (see UX-STANDARDS)
- Responsive design (mobile, tablet, desktop)
- Form validation with clear error messages
- Loading states during API calls

---

## API Endpoints

### GET /api/users/me

Get the current authenticated user's profile information.

**Authentication**: Required

**Response (200)**:
```json
{
  "data": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "User Name",
    "image": "profile_image_url",
    "admin": false,
    "createdAt": "2024-01-01T10:00:00Z",
    "updatedAt": "2024-01-01T10:00:00Z"
  }
}
```

**Error Responses**:
- `401` - Authentication required
- `500` - Server error

### PUT /api/users/me

Update the current authenticated user's profile information.

**Authentication**: Required

**Request Body**:
```json
{
  "name": "Updated Name"
}
```

**Response (200)**:
```json
{
  "data": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "Updated Name",
    "image": "profile_image_url",
    "admin": false,
    "createdAt": "2024-01-01T10:00:00Z",
    "updatedAt": "2024-01-01T11:00:00Z"
  },
  "message": "Profile updated successfully"
}
```

**Error Responses**:
- `401` - Authentication required
- `400` - Invalid request data
- `500` - Server error

**Validation Rules**:
- `name`: Optional string, max length 255
- Email cannot be changed (tied to authentication)


---

## Data Model

### User Model

The User model already exists in the schema. Fields relevant to this ticket:

- `id` - Unique identifier (read-only)
- `email` - Email address (read-only, tied to authentication)
- `name` - Display name (editable)
- `image` - Profile image URL (read-only for now, future enhancement)
- `admin` - Admin flag (read-only)
- `createdAt` - Account creation date (read-only)
- `updatedAt` - Last update timestamp (read-only)

---

## Implementation Details

### File Structure

```
src/app/profile/
  └── page.tsx                    # Profile/Settings page component

src/app/api/users/
  └── me/
      └── route.ts                # GET/PUT /api/users/me endpoint

```

### Component Structure

#### Profile Page (`src/app/profile/page.tsx`)

- Client component (uses hooks, form handling)
- Uses `useAuth` hook for authentication
- Form state management for editing
- Error handling and validation

#### API Route (`src/app/api/users/me/route.ts`)

- GET handler: Returns current user data
- PUT handler: Updates current user data
- Uses `requireAuth` middleware
- Validates request data
- Updates user record in database

### Database Considerations

- Uses existing User model
- No schema changes required
- Updates use Prisma Client

---

## User Flows

### Viewing Profile

1. User clicks on user menu icon in navigation bar
2. User clicks "Profile / Settings" option
3. Page loads with current user information
4. User sees their profile details (name, email, account information)

### Editing Profile

1. User is on Profile/Settings page
2. User edits their name in the form
3. User clicks "Save" button
4. Form validates input
5. API call updates user profile
6. Success message displayed
7. Updated information reflected in UI

---

## Implementation Tasks

### Phase 1: API Endpoints

- [ ] Create `src/app/api/users/me/route.ts`
  - [ ] Implement GET handler to return current user
  - [ ] Implement PUT handler to update current user
  - [ ] Add validation for update requests
  - [ ] Add error handling

### Phase 2: Profile Page

- [ ] Create `src/app/profile/page.tsx`
  - [ ] Set up page layout and structure
  - [ ] Implement profile form component
  - [ ] Add form state management
  - [ ] Add form validation
  - [ ] Add loading states
  - [ ] Add error handling
  - [ ] Add success feedback

### Phase 3: Navigation Integration

- [ ] Update UserMenu component to navigate to `/profile`
- [ ] Replace placeholder "Profile / Settings" button functionality
- [ ] Test navigation flow

### Phase 4: Testing

- [ ] Test viewing profile page
- [ ] Test editing profile information
- [ ] Test form validation
- [ ] Test error handling
- [ ] Test navigation from user menu
- [ ] Test responsive design

---

## Open Questions

1. **Email Editing**: Should email be editable or read-only? (Currently assumed read-only as it's tied to authentication)
2. **Profile Image**: Should profile image editing be included in this ticket? (Currently out of scope)
3. **Password Management**: Should password change functionality be included? (Currently out of scope, using Google OAuth)
4. **Additional Settings**: What other settings should be available on this page? (Future consideration)

---

## Future Enhancements

- Profile image upload/editing
- Email change functionality (if supported by auth system)
- Password management (if using password-based auth)
- Account deletion
- Privacy settings
- Notification preferences
- Theme preferences

---

## Notes

- The User model already exists in the schema - no database migrations needed
- Email is assumed to be read-only as it's typically tied to the authentication provider (Google OAuth)
- Profile image editing can be a future enhancement

---

## Implementation Status

### 📋 Summary

**Current Status**: ⏳ **NOT IMPLEMENTED**

**Last Updated**: [To be updated upon implementation]

**Notes**: 
- This ticket has not yet been implemented
- All implementation tasks are pending
- The UserMenu component currently has placeholder buttons that do not navigate
- No profile page or API endpoints exist yet
