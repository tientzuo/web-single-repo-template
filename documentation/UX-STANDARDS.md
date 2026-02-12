# SA Hub - UX Standards

This document describes the UI standards for the **SA Hub** application. This system gives Zuora SAs, the 10x team, and the broader GS community a place to collaborate to drive towards zero-touch implementations

## Design Philosophy

The application should embody the following design principles:

- **Clean** - Uncluttered interfaces that focus user attention on content
- **Simple** - Intuitive interactions without unnecessary complexity
- **Professional** - Conveying competence and reliability
- **Confident** - Bold choices that communicate ambition and accomplishment
- **Edgy with a tinge of irony** - Modern, sophisticated aesthetic that avoids being humorless or staid but also isn't whimsical

The visual system should communicate the following:
- **Credibility & precision** (enterprise-grade)
- **Modernity & intelligence** (AI-forward, not “corporate beige”)
- **Long-session comfort** (PS teams live in dashboards all day)

## Technology Stack

This application is built with:
- **Next.js** - React framework for production
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS (v4)** - Utility-first CSS framework
- **Node.js** - Runtime environment

## Tailwind CSS

The application uses Tailwind CSS (v4) -- a utility-first design system that gives you low-level styling building blocks (classes) so you can build custom, consistent UI rapidly—without writing traditional CSS.

This design includes:
- Professional, clean dark color palette with CSS custom properties
- Dark mode optimized for long-session comfort
- Responsive design utilities with 8-pt spacing scale
- Component-specific styling with CVA (Class Variance Authority)
- PostCSS integration for optimized builds

## Color Palette CSS Variables

```css
:root {
  /* SA Hub Dark Theme - Optimized for PS Tools */
  /* Background Colors */
  --bg-primary: #0F172A;
  --bg-surface: #111827;
  --bg-elevated: #1F2937;
  
  /* Text Colors */
  --text-primary: #E5E7EB;
  --text-secondary: #9CA3AF;
  --text-muted: #6B7280;
  
  /* Brand Colors */
  --brand-primary: #6366F1;
  --brand-primary-hover: #4F46E5;
  --brand-ai: #22D3EE;
  
  /* Status Colors */
  --status-success: #22C55E;
  --status-warning: #F59E0B;
  --status-error: #EF4444;
  
  /* Legacy/Tailwind Compatibility */
  --bg: var(--bg-primary);
  --card: var(--bg-surface);
  --muted: var(--bg-elevated);
  --border: var(--bg-elevated);
  --primary: var(--brand-primary);
  --primary-foreground: var(--text-primary);
  --accent: var(--brand-ai);
  --accent-foreground: var(--text-primary);
  --ring: var(--brand-primary);
  --text: var(--text-primary);
  --text-muted: var(--text-muted);
  --success: var(--status-success);
  --warning: var(--status-warning);
  --error: var(--status-error);
}
```

**Color Philosophy:**
- **Dark backgrounds** (`#0F172A`, `#111827`, `#1F2937`) - Reduce eye strain for long dashboard sessions, professional and modern
- **Primary brand** (`#6366F1` indigo) - Technical, trustworthy, enterprise-credible
- **AI accent** (`#22D3EE` cyan) - Modern, intelligent, AI-forward
- **High contrast text** (`#E5E7EB` primary, `#9CA3AF` secondary) - Ensures readability for extended work sessions
- **Status colors** - Clear, accessible feedback for success, warnings, and errors

## Responsive Design

Tailwind CSS enables a mobile-first approach with predefined breakpoints. This application is optimized primarily for **Desktop computers**, with strong support for **Tablet devices** for customer-facing activities. Mobile phone support is secondary, but the app should maintain acceptable usability on smaller screens.

### Target Devices & Priorities

1. **Primary: Desktop** (≥ 1024px) - Main development target
2. **Secondary: Tablet** (768px - 1023px) - Essential for working with customers
3. **Tertiary: Mobile** (< 768px) - Should remain functional but not primary focus

### Breakpoint Structure & Usage

| Breakpoint | Min Width | Target Device | Common Use Case |
|------------|-----------|---------------|-----------------|
| `sm:` | 640px | Large phones | Landscape phones, minimal use |
| `md:` | 768px | Tablets | Primary tablet breakpoint |
| `lg:` | 1024px | Desktop | Primary desktop breakpoint |
| `xl:` | 1280px | Large desktop | Large desktop monitors |
| `2xl:` | 1536px | Extra large desktop | Ultra-wide monitors |

**Behavior**
- Base classes (no prefix) apply to all screen sizes, optimized for desktop/tablet
- Responsive prefixes (`md:`, `lg:`, etc.) apply styles at that breakpoint and above
- Styles cascade upward: `lg:` styles override `md:` styles, which override base styles

**Example:**
```tsx
// Base: desktop/tablet (default)
// md: applies at 768px and above (for tablet adjustments)
// lg: applies at 1024px and above (for desktop refinements)
<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
  {/* Optimized for tablet/desktop viewing */}
</div>
```

### Primary Breakpoint: `md:` (768px)

The `md:` breakpoint (768px) is the **primary responsive breakpoint** for this application:
- Tablet support starts here - convenient for working with customers
- Layout adjustments for tablet screens (e.g., navigation, sidebar visibility)
- Grid and column adjustments for tablet form factor
- Used for both layout and typography adjustments

### Secondary Breakpoint: `lg:` (1024px)

The `lg:` breakpoint (1024px) is used for **desktop optimizations**:
- Refined typography scaling for larger screens
- Additional layout columns/spacing for desktop real estate
- Enhanced navigation and sidebar behavior
- Desktop-specific UI enhancements

### Breakpoint Selection Guidelines

- **Base styles: Desktop/Tablet optimized** - Assume 768px+ as the baseline experience
- **Use `md:` for tablet+ layouts and typography** - Primary breakpoint for responsive adjustments
- **Use `lg:` for desktop refinements** - Enhanced spacing, typography, and layout for larger screens
- **Mobile considerations** - Stack layouts vertically, simplify navigation, but maintain core functionality

## Typography System

The typography system aligns with the value system of a professional, modern, AI-forward team highly respected for their expertise, customer-first mindset, and work ethic.

### Primary Fonts

- **Inter** (Sans-serif) - Primary font for UI, dashboards, tables, configs, logs, and body text
  - Designed specifically for UI and dashboards
  - Excellent legibility at small sizes (tables, configs, logs)
  - Neutral but modern — doesn't shout "marketing"
  - Variable font → fewer assets, cleaner performance
  - Fallback: `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `Helvetica Neue`, sans-serif

- **IBM Plex Sans** (Sans-serif) - Used for page titles and section headers
  - Slightly more personality than Inter
  - Feels technical, trustworthy, and enterprise-credible
  - Pairs beautifully with Inter
  - Fallback: `Inter`, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `Helvetica Neue`, sans-serif

**Font Loading:**
- Use Next.js font optimization for both Inter and IBM Plex Sans
- Load Inter as variable font for optimal performance
- Load IBM Plex Sans with appropriate weights (400, 500, 600, 700)
- Both fonts are available via Google Fonts or can be self-hosted
- Variable fonts reduce asset size and improve performance

### Typography Hierarchy

**Display/Page Titles (h1)**
- Font: IBM Plex Sans (or Inter fallback)
- Size: `text-3xl md:text-4xl` (30px tablet / 36px desktop)
- Weight: `font-bold` (700)
- Tracking: `tracking-tight` (-0.025em)
- Use for: Main page titles, major section headers

**Section Headings (h2)**
- Font: IBM Plex Sans (or Inter fallback)
- Size: `text-xl md:text-2xl` (20px tablet / 24px desktop)
- Weight: `font-semibold` (600)
- Use for: Section dividers, content categories

**Subsection Headings (h3)**
- Font: IBM Plex Sans (or Inter fallback)
- Size: `text-lg md:text-xl` (18px tablet / 20px desktop)
- Weight: `font-semibold` (600)
- Use for: Content subsections, card titles

**Body Text**
- Font: Inter (sans-serif)
- Size: `text-base md:text-lg` (16px tablet / 18px desktop)
- Weight: `font-normal` (400)
- Line height: `leading-relaxed` (1.625)
- Use for: Paragraphs, descriptions, content, tables, configs, logs

**UI Text / Labels**
- Font: Inter (sans-serif)
- Size: `text-sm md:text-base` (14px tablet / 16px desktop)
- Weight: `font-medium` (500)
- Use for: Button labels, form labels, navigation items, metadata

**Small Text / Captions**
- Font: Inter (sans-serif)
- Size: `text-xs md:text-sm` (12px tablet / 14px desktop)
- Weight: `font-normal` (400)
- Use for: Timestamps, secondary information, hints, table cell text

### Typography Standards for Content

**Long-form Content / Documentation**
- Font: Inter (sans-serif)
- Size: `text-base md:text-lg` (16px tablet / 18px desktop)
- Line height: `leading-relaxed` (1.625) - ensures comfortable reading
- Color: `text-primary` (`#E5E7EB`) for high contrast readability during extended sessions

**Table Content**
- Font: Inter (sans-serif) - optimized for small sizes
- Size: `text-sm` (14px) - excellent legibility at small sizes
- Line height: `leading-normal` (1.5)
- Color: `text-primary` for data, `text-secondary` for labels

**Configuration / Code Display**
- Font: Inter (sans-serif) - monospace alternative for code blocks
- Size: `text-sm` (14px)
- Line height: `leading-relaxed` (1.625)
- Use monospace font family for actual code: `font-mono`

### Examples

```tsx
// ✅ Correct - Page title with IBM Plex Sans
<h1 className="font-ibm-plex text-3xl md:text-4xl font-bold tracking-tight text-primary">
  Dashboard
</h1>

// ✅ Correct - Section heading with IBM Plex Sans
<h2 className="font-ibm-plex text-xl md:text-2xl font-semibold text-primary">
  Recent Activity
</h2>

// ✅ Correct - Body text with Inter
<p className="font-inter text-base md:text-lg leading-relaxed text-primary">
  This is body text optimized for readability in dashboards and long-form content.
</p>

// ✅ Correct - Table content with Inter (small size)
<td className="font-inter text-sm text-primary">
  Table cell content
</td>

// ✅ Correct - UI label with Inter
<label className="font-inter text-sm md:text-base font-medium text-primary">
  Form Label
</label>
```

## Page Layout

This section documents the standard page layout structure used as a starting point for all pages. The layout is designed to support multiple subsystems with clear navigation between them.

### Container Hierarchy

```
Page Root Container (min-h-screen)
   │
   ├── Navigation Bar (sticky top-0 z-50)
   │   │
   │   ├── Left Section
   │   │   ├── Hamburger Menu Icon (subsystem switcher)
   │   │   └── Application Icon + Name
   │   │
   │   └── Right Section
   │       ├── User Greeting ("Hi <first name>")
   │       └── User Menu Icon (profile, logout, etc.)
   │
   └── PageTransition (no border)
       │
       └── Shell Container
           │
           ├── Header Section (py-2)
           │   │
           │   ├── Title Container (div - flex items-center gap-2)
           │   │   ├── Back Button (optional - arrow icon)
           │   │   └── h1 (Page Title)
           │   │
           │   ├── Subtitle (optional - p element, no margin)
           │   │
           │   └── Buttons Container (optional - in header)
           │       └── Action Buttons
           │
           └── Main Content Container (py-0)
               │
               └── (Content organized using patterns from Main Content Architecture)
```

### Layout Components

**Page Root Container**
- Outermost container with `min-h-screen` class
- Provides full viewport height
- Contains Navigation Bar and PageTransition components
- Background: Dark primary (`--bg-primary` / `#0F172A`)

**Navigation Bar Component**

The navigation bar provides subsystem switching and global navigation.

- **Positioning**: `sticky top-0 z-50` keeps navigation visible when scrolling
- **Styling**: Clean, minimal dark background with subtle border
  - Background: `bg-surface` (`--bg-surface` / `#111827`) with `border-b border-elevated`
  - Height: `h-16` (64px) for consistent spacing
  - No backdrop blur - clean, professional aesthetic

- **Left Section** (Hamburger + Brand):
  - **Hamburger Menu Icon**: Opens subsystem switcher drawer/menu
    - Icon: Three horizontal lines (hamburger icon)
    - Click/click opens drawer showing available subsystems
    - See `FUNCTIONAL-SPEC.md` for the complete list of subsystems
    - Admin subsystem should only be shown to authorized users (check `user.isAdmin`)
    - Current subsystem should be visually indicated
  - **Application Icon + Name**: Brand identifier
    - Icon: Application logo/icon
    - Name: "SA Hub" or application name
    - Links to home/dashboard of current subsystem

- **Right Section** (User Info):
  - **User Greeting**: "Hi <first name>"
    - Shows first name from user profile
    - Friendly, personal touch
    - Font: Inter, medium weight
    - Color: `text-primary` (`#E5E7EB`)
  - **User Menu Icon**: Person/profile icon
    - Dropdown menu on click containing:
      - Profile/Settings
      - Account preferences
      - Logout
    - Visual indicator when menu is open

- **Responsive Behavior**:
  - Tablet (768px+): All elements visible, may adjust spacing
  - Desktop (1024px+): Full layout with optimal spacing
  - Mobile (< 768px): Elements may adjust spacing or stack as needed

- **Conditional Rendering**:
  - Hidden on auth pages (`/auth/*`)
  - May have variant styles for different subsystems

**PageTransition Container**
- Wraps page content to provide smooth page transitions
- Uses Framer Motion for animation effects
- Provides fade and slide animations when navigating between pages
- Animation details:
  - Fade in/out: opacity transitions from 0 to 1
  - Slide up on enter: content slides up from 20px below
  - Slide down on exit: content slides down 20px above
  - Duration: 0.4 seconds with "anticipate" easing
- Respects user motion preferences via `reducedMotion` setting
- Wraps the Shell Container and all page content
- No visual styling applied (no border, no padding) - purely for animation

**Shell Container**
- Full width (no max-width constraint) - takes up the whole screen for maximum workspace
- Provides consistent gutters and spacing

**Header Section**
- Padding: `py-2` (vertical padding)
- Contains page title, optional subtitle, and optional action buttons
- **Title Container**: Uses `flex items-center gap-2` for spacing between back button and title
  - Back button and title are on the same row (side by side)
  - Back Button (optional): Simple link or button element with arrow icon
    - Pattern: `<Link href="..."><ArrowLeft /></Link>` or `<button onClick={...}><ArrowLeft /></button>`
    - Style as needed using Tailwind classes to match UX standards
  - Title: h1 element with `font-ibm-plex text-3xl md:text-4xl font-bold tracking-tight text-primary`
- **Subtitle** (optional): Appears below the title container, spanning full width
  - No margin-top (`mt-0` or no margin class)
  - Uses `text-secondary` (`#9CA3AF`) for styling
  - Font: Inter for body text
  - The header's `py-2` padding provides spacing above and below the entire header section
- Buttons Container (optional) appears in the header, typically on the right side

**Main Content Container**
- Padding: `py-0` (no vertical padding by default)
- Contains content organized using the patterns described in [Main Content Architecture](#main-content-architecture)
- See that section for detailed guidance on organizing content within the main container

