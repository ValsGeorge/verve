# Centralized Theme System

This document explains how to use the centralized theme system in the Verve app.

## Overview

The theme system provides a consistent way to handle colors and styling across the entire application. It supports both direct color values (hex codes) and Tailwind CSS classes, making it flexible for different component requirements.

**🎯 Single Source of Truth**: All colors are defined in `theme.ts` and automatically used by both the React Native theme system and Tailwind CSS.

**🎨 Hybrid Approach**: Use Tailwind classes wherever possible, and the theme system only for React Native components that don't support Tailwind.

## Files

- `theme.ts` - **Single source of truth** for all theme colors and configurations
- `useThemeColors.ts` - Custom hook that provides easy access to theme colors and classes
- `tailwind.config.js` - Imports colors from `theme.ts` for Tailwind integration

## How It Works

1. **Colors are defined once** in `theme.ts` in the `themeColors` object
2. **React Native components** use colors through the `useThemeColors` hook
3. **Tailwind CSS** automatically uses the same colors through the `tw-colors` plugin
4. **Change a color once** in `theme.ts` and it updates everywhere!

## Usage

### 1. Import the hook (only when needed)

```typescript
import { useThemeColors } from '../hooks/useThemeColors';
```

### 2. Use Tailwind classes (Recommended for most cases)

```typescript
const MyComponent = () => {
  return (
    <View className="bg-primary p-4 rounded-lg border border-neutral">
      <Text className="text-text font-bold">
        Hello World
      </Text>
    </View>
  );
};
```

## Available Properties

### Direct Color Access (for React Native components that need hex values)

```typescript
const { colors } = useThemeColors();

// Available colors:
colors.primary; // Main background color
colors.secondary; // Secondary background color
colors.accent; // Accent color (buttons, links)
colors.neutral; // Neutral color (borders, dividers)
colors.text; // Primary text color
colors['text-faded']; // Secondary/faded text color
colors.hover; // Hover state color
```

### Direct Tailwind Classes (Recommended)

You can use these directly in `className` props:

- `bg-primary`, `bg-secondary`, `bg-accent`, `bg-neutral`, `bg-hover`
- `text-text`, `text-accent`, `text-neutral`, `text-text-faded`
- `border-primary`, `border-secondary`, `border-accent`, `border-neutral`

## Usage Patterns

### 1. Pure Tailwind Classes (Recommended for most cases)

```typescript
const MyComponent = () => {
  return (
    <View className="bg-primary p-4 rounded-lg border border-neutral">
      <Text className="text-text font-bold">
        Pure Tailwind - No hook needed!
      </Text>
    </View>
  );
};
```

### 2. React Native components that need hex values

```typescript
const MyComponent = () => {
  const { colors } = useThemeColors();

  return (
    <View className="bg-primary p-4 rounded-lg">
      <TextInput
        style={{
          color: colors.text,
          backgroundColor: colors.secondary,
          borderColor: colors.neutral,
        }}
        placeholder="TextInput needs hex colors"
        placeholderTextColor={colors['text-faded']}
      />
    </View>
  );
};
```

### 3. Mixed approach (Best practice)

```typescript
const MyComponent = () => {
  const { colors } = useThemeColors();

  return (
    <View className="bg-primary p-4 rounded-lg border border-neutral">
      <Text className="text-text font-bold">
        Tailwind for layout
      </Text>
      <ActivityIndicator
        color={colors.accent}
        style={{ marginTop: 8 }}
      />
    </View>
  );
};
```

## When to Use Each Approach

### ✅ Use Tailwind Classes For:

- `View`, `Text`, `TouchableOpacity` components
- Layout, spacing, borders, backgrounds
- Text styling, colors, typography
- Most styling needs

### 🔧 Use Theme System For:

- `TextInput` components (need hex colors)
- `ActivityIndicator` components (need hex colors)
- React Native specific props that don't support className
- Custom animations or complex styling

## Examples

### Login Form (Mixed Approach)

```typescript
const LoginForm = () => {
  const { colors } = useThemeColors();

  return (
    <View className="bg-primary p-4 rounded-lg">
      <Text className="text-text font-bold mb-2">Username</Text>
      <TextInput
        style={{
          color: colors.text,
          backgroundColor: colors.secondary,
          borderColor: colors.neutral,
          borderWidth: 1,
          borderRadius: 4,
          padding: 8,
        }}
        placeholder="Enter username"
        placeholderTextColor={colors['text-faded']}
      />
      <TouchableOpacity className="bg-accent p-3 rounded mt-4">
        <Text className="text-text font-semibold text-center">Login</Text>
      </TouchableOpacity>
    </View>
  );
};
```

### Pure Tailwind Component

```typescript
const Card = () => {
  return (
    <View className="bg-secondary p-4 rounded-lg border border-neutral shadow">
      <Text className="text-text text-lg font-bold">Card Title</Text>
      <Text className="text-text-faded mt-2">Card description</Text>
      <TouchableOpacity className="bg-accent p-2 rounded mt-4">
        <Text className="text-text font-medium text-center">Action</Text>
      </TouchableOpacity>
    </View>
  );
};
```

## Tailwind Integration

The theme system is fully integrated with Tailwind CSS through the `tw-colors` plugin. This means:

✅ **Direct Tailwind Classes**: You can use `bg-primary`, `text-text`, `border-accent`, etc. directly in your `className` props  
✅ **Automatic Theme Switching**: Classes automatically adapt to light/dark themes  
✅ **Type Safety**: The hook provides type-safe access to all theme values  
✅ **Flexibility**: Use either direct classes or the hook depending on your needs  
✅ **Single Source of Truth**: Change colors in `theme.ts` and they update everywhere!

## Adding New Colors

To add new colors to the theme:

1. **Update the `ThemeColors` interface** in `theme.ts`
2. **Add the color values** to the `themeColors` object (both light and dark themes)
3. **The colors will automatically be available** in both React Native and Tailwind!

### Example:

```typescript
// In theme.ts
export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  neutral: string;
  text: string;
  'text-faded': string;
  hover: string;
  // Add new color:
  success: string;
}

export const themeColors = {
  light: {
    // ... existing colors
    success: '#10b981', // New green color
  },
  dark: {
    // ... existing colors
    success: '#059669', // Darker green for dark theme
  },
} as const;
```

Now you can use:

- `colors.success` in React Native components
- `bg-success`, `text-success`, `border-success` as Tailwind classes

## Benefits

1. **Single Source of Truth**: All colors defined in one place (`theme.ts`)
2. **Automatic Sync**: Change a color once, updates everywhere
3. **Type Safety**: TypeScript ensures you use valid color names
4. **Consistency**: Same colors used across the entire app
5. **Easy Updates**: No need to update multiple files
6. **Flexibility**: Support for both hex values and Tailwind classes
7. **Theme Switching**: Automatic color changes when switching between light/dark themes
8. **Direct Tailwind Support**: Use theme colors as native Tailwind classes
9. **Performance**: No hook calls needed for most styling
10. **Developer Experience**: Familiar Tailwind syntax for most cases

## Example Component

See `ExampleComponent.tsx` for a complete example of how to use the theme system in different scenarios.
