# Quick Bites Logo Component - Developer Quick Reference

## 🚀 Quick Import

```jsx
import Logo from '@components/common/Logo'
```

## 📖 Common Use Cases

### Standard Website Header
```jsx
<Logo />
```

### Admin Sidebar (Expanded)
```jsx
<Logo size="text-xl" iconSize="w-10 h-10" />
```

### Admin Sidebar (Collapsed)
```jsx
<Logo iconOnly={true} />
```

### Hero Section (Large)
```jsx
<Logo size="text-4xl" iconSize="w-16 h-16" />
```

### Mobile Header (Small)
```jsx
<Logo size="text-lg" iconSize="w-8 h-8" />
```

### Footer
```jsx
<Logo useFullLogo={true} />
```

## 🎨 Props Reference

| Prop | Type | Default | Options |
|------|------|---------|---------|
| `iconOnly` | boolean | `false` | `true` \| `false` |
| `size` | string | `'text-2xl'` | Any Tailwind text size |
| `iconSize` | string | `'w-10 h-10'` | Any Tailwind width/height |
| `useFullLogo` | boolean | `false` | `true` \| `false` |

## 🎯 Sizing Guide

### Icon Sizes
- **Small**: `w-6 h-6` (24px) - Mobile nav
- **Medium**: `w-8 h-8` (32px) - Compact header
- **Standard**: `w-10 h-10` (40px) - Default
- **Large**: `w-12 h-12` (48px) - Prominent placement
- **Extra Large**: `w-16 h-16` (64px) - Hero sections

### Text Sizes
- **Small**: `text-lg` (18px)
- **Medium**: `text-xl` (20px)
- **Standard**: `text-2xl` (24px)
- **Large**: `text-3xl` (30px)
- **Extra Large**: `text-4xl` (36px)

## 🌗 Theme Behavior

- **Automatically detects** light/dark mode via `useTheme()` hook
- Uses `logo-light.svg` in light mode
- Uses `logo-dark.svg` in dark mode
- No manual theme prop needed!

## ✅ Best Practices

1. **Use iconOnly for collapsed sidebars**
   ```jsx
   <Logo iconOnly={isSidebarCollapsed} />
   ```

2. **Match icon and text sizes proportionally**
   ```jsx
   {/* Good */}
   <Logo size="text-xl" iconSize="w-10 h-10" />
   
   {/* Avoid */}
   <Logo size="text-4xl" iconSize="w-6 h-6" />
   ```

3. **Use useFullLogo sparingly**
   - Good for: Footers, splash screens
   - Avoid in: Navigation bars (use icon + text)

4. **Consider mobile responsiveness**
   ```jsx
   <Logo 
     size="text-lg md:text-2xl" 
     iconSize="w-8 h-8 md:w-10 md:h-10" 
   />
   ```

## 🐛 Troubleshooting

### Logo not showing
- Check SVG files exist in `src/assets/`
- Verify import paths are correct
- Check browser console for errors

### Wrong theme logo
- Ensure `useTheme` hook is available
- Check ThemeContext is wrapping your app
- Verify CSS variables are defined

### Layout issues
- Use flexbox parent: `flex items-center`
- Add appropriate gaps: `gap-2.5`
- Ensure no conflicting CSS

## 📱 Responsive Examples

### Desktop + Mobile
```jsx
<Logo 
  size="text-lg sm:text-xl md:text-2xl"
  iconSize="w-8 h-8 sm:w-9 h-9 md:w-10 h-10"
/>
```

### Tablet Breakpoint
```jsx
<Logo 
  iconOnly={isTablet}
  size="text-xl"
  iconSize="w-10 h-10"
/>
```

## 🎨 Advanced Customization

### Custom Wrapper
```jsx
<div className="flex items-center gap-3 p-4 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl">
  <Logo size="text-2xl" iconSize="w-12 h-12" />
</div>
```

### With Badge
```jsx
<div className="relative">
  <Logo />
  <span className="absolute -top-1 -right-1 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
    New
  </span>
</div>
```

### Animated Entrance
```jsx
<div className="animate-fade-in">
  <Logo />
</div>
```

## 🔗 Related Components

- `Header.jsx` - Website navigation bar
- `AdminLayout.jsx` - Admin dashboard sidebar
- `Footer.jsx` - Website footer

## 📚 More Resources

- [Full Branding Guide](./BRANDING_GUIDE.md)
- [Usage Examples](./src/components/examples/BrandingExamples.jsx)
- [Component Source](./src/components/common/Logo.jsx)

---

**Quick Bites** | Fast Food Ordering System  
Version 2.0.0 | January 2026
