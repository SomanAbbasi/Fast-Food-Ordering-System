# Quick Bites - Professional Header & Branding System

## 📋 Overview

This guide documents the complete branding implementation for **Quick Bites** fast food ordering system, including responsive headers for both the public website and admin dashboard with full light/dark mode support.

---

## 🎨 Logo Assets

Located in: `src/assets/`

- **logo-icon.svg** - Icon only (24x24 to 48x48px)
- **logo-light.svg** - Full logo for light mode
- **logo-dark.svg** - Full logo for dark mode  
- **logo-full.svg** - Complete branded logo
- **logo.png** - Fallback PNG version

---

## 🏗️ Architecture

### Component Structure

```
src/components/common/
├── Logo.jsx           # Reusable logo component (theme-aware)
├── Header.jsx         # Public website header/navbar
└── AdminLayout.jsx    # Admin dashboard with sidebar
```

---

## 📦 Logo Component (`Logo.jsx`)

### Features

✅ **Automatic Theme Switching** - Detects light/dark mode and uses appropriate logo  
✅ **Icon-Only Mode** - Perfect for collapsed sidebars  
✅ **Responsive Sizing** - Customizable icon and text sizes  
✅ **Accessibility** - Proper alt text and ARIA labels  
✅ **Smooth Animations** - Hover effects with scale transition  

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `iconOnly` | boolean | `false` | Show only icon (hide text) |
| `size` | string | `'text-2xl'` | Tailwind text size class |
| `iconSize` | string | `'w-10 h-10'` | Icon container size |
| `useFullLogo` | boolean | `false` | Use full logo SVG instead of icon + text |

### Usage Examples

#### Standard Logo (Website Header)
```jsx
<Logo />
```

#### Icon Only (Collapsed Sidebar)
```jsx
<Logo iconOnly={true} />
```

#### Large Logo (Hero Section)
```jsx
<Logo size="text-4xl" iconSize="w-16 h-16" />
```

#### Full Logo SVG
```jsx
<Logo useFullLogo={true} />
```

---

## 🌐 Website Header (`Header.jsx`)

### Features

✅ **Responsive Navigation** - Desktop pill-style nav, mobile hamburger menu  
✅ **Theme Toggle** - Sun/moon icon with smooth transition  
✅ **Shopping Cart** - Badge with item count  
✅ **User Profile** - Dropdown menu with account actions  
✅ **Glass Morphism** - Modern frosted glass effect  

### Structure

```
Header
├── Logo (left)
├── Desktop Navigation (center)
│   └── Home | Menu | About | Contact
└── Actions (right)
    ├── Theme Toggle
    ├── Shopping Cart (with badge)
    └── User Profile/Login
```

### Responsive Behavior

- **Desktop (≥768px)**: Full horizontal layout with centered navigation
- **Mobile (<768px)**: Hamburger menu with slide-in drawer
- Logo always visible and properly sized

### Dark Mode

Automatically adapts using CSS variables:
- `var(--text)` - Main text color
- `var(--card)` - Card background
- `var(--border)` - Border colors
- `var(--accent)` - Brand accent color

---

## 🔐 Admin Dashboard (`AdminLayout.jsx`)

### Features

✅ **Collapsible Sidebar** - Toggle between expanded and icon-only  
✅ **Mobile Responsive** - Overlay sidebar on mobile with backdrop  
✅ **Theme-Aware Branding** - Logo adapts to light/dark mode  
✅ **User Info Section** - Shows logged-in admin details  
✅ **Navigation Items** - Icon + label navigation menu  
✅ **System Status** - Operational status indicator  

### Sidebar Structure

```
Sidebar (Collapsible)
├── Logo & Branding (fixed top)
│   ├── Logo Component (icon-only when collapsed)
│   ├── "Quick Bites" text
│   └── "Admin Dashboard" subtitle
├── User Info Section
│   ├── Logged in as: [Name]
│   └── Role: [admin]
├── Navigation Menu
│   ├── Dashboard
│   ├── Orders
│   ├── Menu Items
│   ├── Categories
│   ├── Deals
│   ├── Featured Slider
│   ├── Users
│   ├── Reviews
│   ├── Analytics
│   └── Settings
└── System Status (fixed bottom)
    └── "All Systems Operational"
```

### Collapsed State

When sidebar is collapsed (`isSidebarCollapsed = true`):
- Shows icon-only logo
- Hides all text labels
- Shows tooltips on hover
- Width: 88px
- Perfect for maximizing content area

### Expanded State

When sidebar is expanded:
- Shows full logo with text
- Shows navigation labels
- Shows user information
- Width: 256px (w-64)

---

## 🎯 Typography & Styling

### Brand Font

The system uses your existing CSS variable font stack:
```css
font-family: var(--font-family);
```

Recommended fonts (via Google Fonts or local):
- **Inter** - Clean, modern, excellent readability
- **Poppins** - Friendly, rounded, approachable
- **Roboto** - Professional, versatile

### Color Palette

#### Light Mode
- Background: White / Light Gray
- Text: Dark Gray (#1f2937)
- Borders: Light Gray (#e5e7eb)
- Accent: Primary brand color

#### Dark Mode
- Background: Dark Gray (#0f1419)
- Text: White / Light Gray
- Borders: Dark Gray (#1f2937)
- Accent: Bright brand color

### Spacing

Consistent spacing throughout:
- Logo padding: `p-5` or `p-6`
- Navigation items: `py-2.5 px-3`
- Icon gaps: `gap-2.5` or `gap-3`

---

## ♿ Accessibility

### ARIA Labels

All interactive elements have proper labels:
```jsx
aria-label="Quick Bites Home"
aria-label="Toggle theme"
aria-label="Open cart"
aria-label="Expand sidebar"
```

### Alt Text

All logos include descriptive alt text:
```jsx
alt="Quick Bites Logo"
```

### Keyboard Navigation

- All navigation links are keyboard accessible
- Tab order is logical and intuitive
- Focus states are clearly visible

### Color Contrast

- Text meets WCAG AA standards
- Theme toggle ensures sufficient contrast
- Border colors provide clear separation

---

## 📱 Responsive Breakpoints

### Mobile (<768px)
- Hamburger menu for website header
- Sidebar overlays content with backdrop
- Full-width layout

### Tablet (768px - 1024px)
- Desktop navigation visible
- Sidebar can be collapsed for more space
- Optimized spacing

### Desktop (≥1024px)
- Full navigation and sidebar
- Expanded layout
- Hover effects enabled

---

## 🚀 Quick Start

### 1. Import Components

```jsx
import Logo from '@components/common/Logo'
import Header from '@components/common/Header'
import AdminLayout from '@components/common/AdminLayout'
```

### 2. Use in Public Pages

```jsx
function App() {
  return (
    <div>
      <Header />
      <main>{/* Your content */}</main>
    </div>
  )
}
```

### 3. Use in Admin Pages

```jsx
function AdminApp() {
  return (
    <AdminLayout>
      {/* Admin page content */}
    </AdminLayout>
  )
}
```

---

## 🎨 Customization

### Change Logo Size (Website)

Edit `Logo.jsx` default props:
```jsx
<Logo size="text-3xl" iconSize="w-12 h-12" />
```

### Adjust Sidebar Width

Edit `AdminLayout.jsx`:
```jsx
const sidebarWidth = isSidebarCollapsed ? 'w-[88px]' : 'w-72' // Changed from w-64
```

### Modify Brand Colors

Update CSS variables in your theme:
```css
:root {
  --accent: #ff6b35;  /* Brand orange */
  --accent2: #f7931e; /* Secondary orange */
}
```

---

## ✨ Animation Details

### Logo Hover Effect
```jsx
group-hover:scale-105
```
- Smooth 300ms scale transition
- Subtle lift effect

### Navigation Pills
```css
.nav-pill {
  transition: all 300ms;
}
.nav-pill-active {
  /* Active state styling */
}
```

### Sidebar Collapse
```jsx
transition-all duration-300 ease-in-out
```
- Smooth width transition
- Content fades in/out

---

## 🔧 Troubleshooting

### Logo Not Appearing

1. Check asset paths are correct
2. Verify SVG files exist in `src/assets/`
3. Check import statements

### Theme Not Switching

1. Ensure `useTheme` hook is imported
2. Verify ThemeContext is wrapped around app
3. Check CSS variables are defined

### Sidebar Not Collapsing

1. Check `isSidebarCollapsed` state
2. Verify button onClick handler
3. Check width classes are applied

---

## 📚 Best Practices

1. **Always use the Logo component** - Don't hardcode logo images
2. **Test in both themes** - Verify light and dark mode appearance
3. **Check mobile responsiveness** - Test on various screen sizes
4. **Maintain accessibility** - Don't skip ARIA labels
5. **Use consistent spacing** - Follow established gap patterns

---

## 🎯 Future Enhancements

- [ ] Add logo animation on page load
- [ ] Implement breadcrumb navigation
- [ ] Add search functionality to header
- [ ] Create theme customization panel
- [ ] Add notification center
- [ ] Implement progressive web app features

---

## 📄 License

This branding system is part of the Quick Bites project.

---

## 👥 Credits

Designed for modern, professional fast-food ordering experience with attention to:
- User experience (UX)
- Accessibility (A11y)
- Responsive design (RWD)
- Performance optimization
- Code maintainability

---

**Last Updated:** January 2026  
**Version:** 2.0.0
