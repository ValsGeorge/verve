# Modal Panel Component

A reusable modal panel component that slides in from different directions, perfect for mobile navigation and side panels.

## Features

- **Multiple Directions**: Slide in from left, right, top, or bottom
- **Reusable Content**: Support for navbar, timer, or custom content
- **Mobile Optimized**: Responsive design with mobile-specific controls
- **Smooth Animations**: CSS transitions with backdrop blur
- **Accessibility**: Keyboard support (Escape to close)
- **Flexible**: Customizable width, height, and behavior

## Usage

### Basic Usage

```html
<app-modal-panel
  [visible]="showPanel"
  [direction]="'left'"
  [content]="'navbar'"
  [width]="'w-80'"
  [height]="'h-full'"
  [showOverlay]="true"
  [closeOnOverlayClick]="true"
  [closeOnEscape]="true"
  (visibleChange)="onVisibilityChange($event)"
  (closed)="onPanelClosed()">
</app-modal-panel>
```

### Using the Service

```typescript
import { ModalPanelService } from '../../services/modal-panel/modal-panel.service';

constructor(private modalPanelService: ModalPanelService) {}

// Open navbar from left
openNavbar() {
  this.modalPanelService.openNavbar('left');
}

// Open timer from right
openTimer() {
  this.modalPanelService.openTimer('right');
}

// Close panel
closePanel() {
  this.modalPanelService.close();
}
```

## Input Properties

| Property              | Type                                     | Default    | Description                     |
| --------------------- | ---------------------------------------- | ---------- | ------------------------------- |
| `visible`             | `boolean`                                | `false`    | Controls panel visibility       |
| `direction`           | `'left' \| 'right' \| 'top' \| 'bottom'` | `'left'`   | Slide direction                 |
| `content`             | `'navbar' \| 'timer' \| 'custom'`        | `'navbar'` | Content type                    |
| `width`               | `string`                                 | `'w-80'`   | Panel width (Tailwind classes)  |
| `height`              | `string`                                 | `'h-full'` | Panel height (Tailwind classes) |
| `customContent`       | `any`                                    | `null`     | Custom content template         |
| `showOverlay`         | `boolean`                                | `true`     | Show backdrop overlay           |
| `closeOnOverlayClick` | `boolean`                                | `true`     | Close on overlay click          |
| `closeOnEscape`       | `boolean`                                | `true`     | Close on Escape key             |

## Output Events

| Event           | Type      | Description                     |
| --------------- | --------- | ------------------------------- |
| `visibleChange` | `boolean` | Emitted when visibility changes |
| `closed`        | `void`    | Emitted when panel is closed    |

## Content Types

### Navbar Content

```html
<app-modal-panel [content]="'navbar'">
  <!-- Automatically includes app-navbar component -->
</app-modal-panel>
```

### Timer Content

```html
<app-modal-panel [content]="'timer'">
  <!-- Automatically includes app-timer component -->
</app-modal-panel>
```

### Custom Content

```html
<app-modal-panel [content]="'custom'" [customContent]="customTemplate">
  <!-- Use custom template -->
</app-modal-panel>
```

## Mobile Integration

The component is designed to work seamlessly with mobile devices:

```typescript
// In your component
isMobile = window.innerWidth <= 768;

openMobileNavbar() {
  if (this.isMobile) {
    this.modalPanelService.openMobileNavbar();
  }
}
```

## Styling

The component uses Tailwind CSS classes and follows your existing design system:

- **Background**: `bg-primary`
- **Border**: `border-neutral`
- **Text**: `text-text`
- **Hover**: `hover:bg-hover`
- **Transitions**: `transition-all duration-300`

## CSS Classes

The component includes responsive CSS for mobile devices:

```css
@media (max-width: 768px) {
  .modal-panel-left,
  .modal-panel-right {
    width: 100vw;
    max-width: 320px;
  }
}
```

## Examples

### Mobile Navigation

```typescript
// In core.component.ts
openNavbar() {
  this.modalPanelService.openMobileNavbar();
}

openTimer() {
  this.modalPanelService.openMobileTimer();
}
```

### Custom Panel

```typescript
// Open custom panel
this.modalPanelService.openCustom({
  direction: 'right',
  width: 'w-96',
  height: 'h-3/4',
  customContent: myCustomTemplate,
});
```

## Best Practices

1. **Mobile First**: Always test on mobile devices
2. **Performance**: Use `OnPush` change detection for better performance
3. **Accessibility**: Ensure keyboard navigation works
4. **Responsive**: Test different screen sizes
5. **Content**: Keep content focused and relevant

## Troubleshooting

### Panel not showing

- Check if `visible` is set to `true`
- Verify component is declared in module
- Check z-index conflicts

### Animation issues

- Ensure `BrowserAnimationsModule` is imported
- Check CSS transitions are not disabled

### Mobile issues

- Test on actual mobile devices
- Check viewport meta tag
- Verify touch events work properly
