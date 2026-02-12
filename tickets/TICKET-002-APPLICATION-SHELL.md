# Application Shell Implementation

Build out the application shell based on the standards outlined in `UX-STANDARDS.md`. This ticket covers the foundational UI components that provide consistent navigation and layout across the application.

---

## 📋 Status

**Current Status: Ready for Implementation

**Completion Date:** [To be completed]

---

## 🎯 Goals

1. Implement a consistent navigation bar following UX standards
2. Create separate home page experiences for authenticated and unauthenticated users
3. Build subsystem switching capability 
4. Implement user profile dropdown with logout functionality
5. Establish the application shell/layout structure

---

## 📐 Requirements

### Navigation Bar Component

Create a new `NavigationBar` component that implements the structure defined in `UX-STANDARDS.md`:

#### Structure
- **Positioning**: `sticky top-0 z-50` - stays visible when scrolling
- **Styling**: Clean dark background with subtle border (use colors as specified in `UX-STANDARDS.md`)
- **Height**: `h-16` (64px) for consistent spacing
- **No backdrop blur** - clean, professional aesthetic

#### Left Section
- **Hamburger Menu Icon**:
  - Three horizontal lines icon
  - Opens subsystem switcher drawer/menu
  - Available subsystems: See `FUNCTIONAL-SPEC.md` for the complete list of subsystems
  - Admin subsystem should only be shown to authorized users (check `user.isAdmin` from `useAuth()` hook)
  - Current subsystem should be visually indicated based on current route
  - For now, can be a simple dropdown or slide-out drawer
  - Subsystem switching updates the URL and navigates to the subsystem's home route

- **Application Icon + Name**:
  - Application logo/icon (can use a simple placeholder initially)
  - Name: "SA Hub" or application name
  - Links to home/dashboard of current subsystem based on route
  - Route structure: Each subsystem has a home route (e.g., `/projects`, `/tools`, etc.) - see `FUNCTIONAL-SPEC.md` for subsystem list
  - `/` (root) when no specific subsystem is active
  - Uses fonts as specified in `UX-STANDARDS.md`

#### Right Section
- **User Greeting**:
  - "Hi <first name>"
  - Extract first name from `user.name` (split by space and take first part)
  - Fallback logic: If `user.name` is null or empty, use email prefix (before @) or email itself
  - Implementation: `user.name?.split(' ')[0] || user.email.split('@')[0] || user.email`
  - Friendly, personal touch
  - Only visible when authenticated

- **User Menu Icon**:
  - Person/profile icon
  - Dropdown menu on click containing:
    - Profile/Settings (placeholder for now)
    - Account preferences (placeholder for now)
    - Logout
  - Visual indicator when menu is open
  - Only visible when authenticated

#### Responsive Behavior
- **Tablet (768px+)**: All elements visible, may adjust spacing
- **Desktop (1024px+)**: Full layout with optimal spacing
- **Mobile (< 768px)**: Elements may adjust spacing or stack as needed

#### Conditional Rendering
- Hidden on auth pages (`/auth/*`) if those routes exist
- Hidden when user is not authenticated (show minimal bar or nothing)
- Only show subsystem switcher if user has access to multiple subsystems

---

### Home Page - Unauthenticated State

When the user is not authenticated, the home page should:

1. **Display a clean, welcoming interface**:
   - Remove the simple "Hello World!" text
   - Show application branding/name
   - Clear call-to-action for signing in
   - Brief value proposition (optional for MVP)

2. **Google Sign-In Integration**:
   - Keep existing Google Sign-In button functionality
   - Improve styling to match UX standards (Clean, Professional, Confident)
   - Use fonts and colors as specified in `UX-STANDARDS.md`

3. **Layout**:
   - Full-width container with centered content area (max-w-4xl or similar for sign-in form)
   - Use the shell container structure (full width as specified in `UX-STANDARDS.md`)
   - Use background colors as specified in `UX-STANDARDS.md`
   - No navigation bar (or minimal navigation bar)

4. **Design Principles**:
   - Clean and uncluttered
   - Professional appearance

---

### Home Page - Authenticated State

When the user is authenticated, the home page should:

1. **Dashboard Overview**:
   - Welcome message with user's first name
   - Quick access to key features:
     - Create a New Project
     - See my Current Projects
     - Access SA Tools
   - Recent activity summary (placeholder for now)

2. **Layout**:
   - Use full navigation bar with all elements
   - Shell container full width (as specified in `UX-STANDARDS.md`)
   - Follow page layout structure from UX standards

3. **Quick Actions**:
   - Cards or buttons for primary actions
   - Clear visual hierarchy
   - Responsive grid layout

4. **Design**:
   - Clean, professional dashboard feel
   - Use typography and colors as specified in `UX-STANDARDS.md`

---

### User Profile Dropdown

Replace the inline logout button with a dropdown menu accessed via the profile icon:

#### Dropdown Menu Items
1. **Profile/Settings** (placeholder link - can go to `/profile` or show "Coming soon")
2. **Account Preferences** (placeholder - can show "Coming soon")
3. **Logout** - functional logout button
   - Calls the `logout()` function from `useAuth` hook
   - Should handle errors gracefully
   - Redirect to home page after logout

#### Dropdown Behavior
- Opens on click of profile icon
- Closes when clicking outside or selecting an item
- Visual indicator when open (highlighted icon or dropdown shadow)
- Positioned below the profile icon, aligned to the right
- Clean, minimal styling matching UX standards

#### Implementation Notes
- Use a dropdown component (can be custom or from a UI library)
- Ensure accessibility (keyboard navigation, ARIA labels)
- Smooth open/close animations

---

### Application Shell/Layout Structure

Update `src/app/layout.tsx` to include:

1. **Root Layout Container**:
   - `min-h-screen` class
   - Use background colors as specified in `UX-STANDARDS.md`
   - Typography setup as specified in `UX-STANDARDS.md`

2. **Font Configuration**:
   - Set up font variables as specified in `UX-STANDARDS.md`
   - See `UX-STANDARDS.md` for font hierarchy and fallbacks

3. **Navigation Bar Integration**:
   - Include NavigationBar component
   - Conditionally render based on authentication state
   - Hide on specific routes if needed (e.g., `/auth/*`)

4. **Page Container Structure**:
   - Wrapper for page content following UX standards
   - Shell container full width (as specified in `UX-STANDARDS.md`)
   - Consistent padding and spacing

5. **PageTransition (Optional for MVP)**:
   - PageTransition wrapper with Framer Motion can be added later
   - For MVP, can skip this and add in a future enhancement
   - If implementing, see `UX-STANDARDS.md` for animation details

---

## 🛠️ Implementation Details

### Subsystem Routing Structure

The application uses route-based subsystem navigation. See `FUNCTIONAL-SPEC.md` for the complete list of subsystems.

**Routing Pattern:**
- Each subsystem has a dedicated route path following the pattern: `/{subsystem-name}/*`
- Home route for each subsystem: `/{subsystem-name}` (e.g., `/projects`, `/tools`, `/time-tracking`, `/community`, `/admin`)
- All subsystem-specific pages are nested under their respective route paths
- Admin subsystem (`/admin/*`) requires admin permissions (use `AdminGuard` component)

**Root Route**: `/`
- Shows home page (authenticated or unauthenticated state)
- Can redirect to default subsystem or show overview

**Implementation Notes:**
- Use Next.js App Router with route groups or folders for each subsystem
- NavigationBar should detect current subsystem from `usePathname()` hook
- Subsystem switcher should navigate to the home route of selected subsystem
- Application icon/name should link to current subsystem's home route
- Read subsystem list from `FUNCTIONAL-SPEC.md` to ensure consistency

### Components to Create

1. **`src/components/NavigationBar.tsx`**
   - Main navigation bar component
   - Props: user info from `useAuth()` hook
   - Uses `usePathname()` to detect current subsystem from route
   - Handles responsive behavior
   - Reads subsystem list from `FUNCTIONAL-SPEC.md` (or hardcode based on that spec)
   - Conditionally shows Admin subsystem based on `user.isAdmin`

2. **`src/components/SubsystemSwitcher.tsx`** (optional, can be part of NavBar)
   - Hamburger menu drawer/sheet
   - List of available subsystems (read from `FUNCTIONAL-SPEC.md` or hardcode based on that spec)
   - Filter subsystems by user permissions (hide Admin if not admin)
   - Current subsystem indicator based on route
   - Navigates to subsystem home routes on selection

3. **`src/components/UserMenu.tsx`**
   - Profile icon with dropdown
   - Menu items (Profile, Preferences, Logout)
   - Dropdown state management
   - Uses `logout()` from `useAuth()` hook

4. **Update `src/app/layout.tsx`**
   - Integrate NavigationBar
   - Add font configuration (Inter and IBM Plex Sans)
   - Update root container structure with dark theme colors
   - Conditionally render NavigationBar (hide on `/auth/*` routes)

5. **Update `src/app/page.tsx`**
   - Separate unauthenticated and authenticated views
   - Remove inline logout button (moved to dropdown)
   - Improve styling per UX standards
   - Add dashboard content for authenticated users with quick actions

6. **Create Subsystem Home Pages**
   - Create a home page for each subsystem listed in `FUNCTIONAL-SPEC.md`
   - Route structure: `src/app/{subsystem-name}/page.tsx` (e.g., `src/app/projects/page.tsx`)
   - Each home page should display a simple "Coming Soon" message
   - Use the standard page layout structure from `UX-STANDARDS.md`:
     - Header Section with subsystem name as title
     - Main Content Container with centered "Coming Soon" text
   - Style according to UX standards (fonts, colors, typography)
   - Example subsystems to create (see `FUNCTIONAL-SPEC.md` for complete list):
     - `/projects` → `src/app/projects/page.tsx`
     - `/tools` → `src/app/tools/page.tsx`
     - `/time-tracking` → `src/app/time-tracking/page.tsx`
     - `/community` → `src/app/community/page.tsx`
     - `/admin` → `src/app/admin/page.tsx` (should use `AdminGuard` component)

### Typography Setup

Set up font classes/variables as specified in `UX-STANDARDS.md`. See the Typography System section for details on font hierarchy, font families, and fallbacks.

### Color Palette

Use CSS variables and color palette as specified in `UX-STANDARDS.md`. See the Color Palette CSS Variables section for the complete color system.

### Responsive Breakpoints

- Base: Desktop/Tablet optimized
- `md:` (768px): Tablet adjustments
- `lg:` (1024px): Desktop refinements

---

## ✅ Acceptance Criteria

**Status:** Ready for implementation

- [ ] Navigation bar component created and follows UX standards structure
- [ ] Hamburger menu icon opens subsystem switcher (can be simple dropdown initially)
- [ ] Application icon + name visible and links to home
- [ ] User greeting ("Hi <first name>") appears when authenticated with proper first name extraction
- [ ] Profile icon with dropdown menu works correctly
- [ ] Logout button moved from inline to dropdown menu
- [ ] Logout functionality works and redirects appropriately
- [ ] Home page displays different content for unauthenticated vs authenticated users
- [ ] Unauthenticated home page has clean, professional sign-in interface
- [ ] Authenticated home page shows dashboard with quick actions
- [ ] Navigation bar hides/shows appropriately based on authentication state
- [ ] Layout structure follows UX standards container hierarchy
- [ ] Subsystem routing works correctly (navigation to subsystem routes per `FUNCTIONAL-SPEC.md`)
- [ ] Current subsystem is correctly detected from route and visually indicated
- [ ] Home pages created for each subsystem with "Coming Soon" message
- [ ] Subsystem home pages follow UX standards layout structure
- [ ] Admin subsystem home page uses `AdminGuard` component
- [ ] Typography uses fonts as specified in `UX-STANDARDS.md`
- [ ] Responsive design works on tablet (768px+) and desktop (1024px+)
- [ ] Mobile view degrades gracefully
- [ ] All components follow design principles (Clean, Simple, Professional, Confident)

---

## 📝 Notes

- For initial implementation, subsystem switching can be a simple dropdown/menu. Full drawer implementation can be enhanced later.
- Font loading: See `UX-STANDARDS.md` for font loading guidelines and fallback specifications.
- Page transitions (Framer Motion) are optional for MVP and can be added in a future ticket if desired.
- Button components: Use simple HTML buttons or Next.js Link components. No complex Button component library required for MVP.
- First name extraction: Parse from `user.name` by splitting on space and taking first part, with fallback to email prefix or full email.

---

## 🔗 Related Documentation

- `documentation/UX-STANDARDS.md` - Full design standards reference
- `documentation/FUNCTIONAL-SPEC.md` - Complete list of subsystems and their purposes
- `src/hooks/useAuth.ts` - Authentication hook for user data
- `src/components/AdminGuard.tsx` - Reference for permission checking

---

## 🚀 Future Enhancements (Out of Scope)

- Full drawer/sidebar for subsystem switcher
- Page transition animations (Framer Motion)
- Profile and settings pages
- More sophisticated dashboard widgets
- Real-time notifications in navigation bar
- Breadcrumb navigation for deep pages

