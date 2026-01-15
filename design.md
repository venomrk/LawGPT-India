# LawGPT India - Design System

## Brand Identity

### Colors
```css
:root {
  /* Primary - Legal Blue */
  --primary-900: #1a237e;
  --primary-700: #303f9f;
  --primary-500: #3f51b5;
  --primary-300: #7986cb;
  --primary-100: #c5cae9;

  /* Secondary - Trust Gold */
  --secondary-500: #ffc107;
  --secondary-300: #ffd54f;

  /* Accent - Success Green */
  --accent-500: #4caf50;
  --accent-300: #81c784;

  /* Neutrals */
  --gray-900: #1a1a2e;
  --gray-700: #2d2d44;
  --gray-500: #4a4a68;
  --gray-300: #8888a8;
  --gray-100: #e8e8f0;
  --white: #ffffff;

  /* Semantic */
  --error: #ef5350;
  --warning: #ff9800;
  --info: #2196f3;
}
```

### Typography
- **Headings**: Inter (700, 600)
- **Body**: Inter (400, 500)
- **Code/Legal**: JetBrains Mono

### Spacing Scale
```css
--space-1: 4px;
--space-2: 8px;
--space-3: 16px;
--space-4: 24px;
--space-5: 32px;
--space-6: 48px;
--space-7: 64px;
```

## Component Library

### Buttons
```
Primary: Blue 500, white text, rounded-lg
Secondary: Outlined, blue border
Ghost: Transparent, blue text
Danger: Red 500, white text
```

### Cards
- Background: White/Gray-900 (dark mode)
- Border-radius: 12px
- Shadow: Subtle elevation
- Padding: 24px

### Chat Interface
- AI messages: Left-aligned, blue accent
- User messages: Right-aligned, gray background
- Citations: Collapsible with source links
- Loading: Typing indicator animation

## Page Layouts

### 1. Landing Page
```
┌────────────────────────────────────────┐
│  Navbar: Logo | Features | Pricing     │
├────────────────────────────────────────┤
│  Hero: "India's AI Legal Assistant"    │
│  [Try Free] [Watch Demo]               │
├────────────────────────────────────────┤
│  Features Grid (3 columns)             │
├────────────────────────────────────────┤
│  How It Works (Steps)                  │
├────────────────────────────────────────┤
│  Pricing Cards                         │
├────────────────────────────────────────┤
│  Testimonials Carousel                 │
├────────────────────────────────────────┤
│  FAQ Accordion                         │
├────────────────────────────────────────┤
│  Footer: Links | Newsletter | Social   │
└────────────────────────────────────────┘
```

### 2. Chat Dashboard
```
┌─────────┬──────────────────────────────┐
│ Sidebar │  Chat Header                 │
│         ├──────────────────────────────┤
│ History │                              │
│         │  Chat Messages               │
│ New     │  (AI + User)                 │
│ Chat    │                              │
│         │  Citations panel             │
│ Settings├──────────────────────────────┤
│         │  [Input] [Send] [Voice]      │
└─────────┴──────────────────────────────┘
```

### 3. Document Templates
```
┌──────────────────────────────────────────┐
│  Search & Filter Bar                     │
├──────────────────────────────────────────┤
│  Category Tabs: All|Contract|Property    │
├─────────┬─────────┬─────────┬───────────┤
│ Template│ Template│ Template│ Template  │
│ Card    │ Card    │ Card    │ Card      │
├─────────┴─────────┴─────────┴───────────┤
│  Pagination                              │
└──────────────────────────────────────────┘
```

### 4. User Profile
```
┌──────────────────────────────────────────┐
│  Profile Header (Avatar, Name, Plan)     │
├──────────────────────────────────────────┤
│  Tabs: Account | Billing | Security      │
├──────────────────────────────────────────┤
│  Tab Content                             │
│  - Edit Profile Form                     │
│  - Subscription Management               │
│  - 2FA Settings                          │
└──────────────────────────────────────────┘
```

## User Flows

### Legal Query Flow
```
1. User opens chat
2. Types legal question
3. AI processes with RAG
4. Response with citations
5. User can ask follow-up
6. Save to history
```

### Document Generation Flow
```
1. Browse templates
2. Select template
3. Fill form fields
4. Preview document
5. Download PDF/DOCX
6. Save to vault
```

## Accessibility
- WCAG 2.1 AA compliant
- Keyboard navigation
- Screen reader support
- High contrast mode
- Font size scaling

## Responsive Breakpoints
```css
--mobile: 375px;
--tablet: 768px;
--desktop: 1024px;
--wide: 1440px;
```
