---
name: component-hierarchy
description: Summarizes uncommitted changes and flags anything risky. Use when the user asks what changed, wants a commit message, or asks to review their diff.
---

# Component Hierarchy

When writing or editing UI code, always follow this strict component priority order:

## 1. Reuse existing components first

Before writing any new UI markup, search `src/components/` for something that already does the job:

- `src/components/common/` — shared primitives (`InputField`, `SelectField`, `DifficultyChip`, `StatusChip`, `PasswordInputWithToggle`, `GoogleAuthButton`, `TestMakerLogo`, `TextDivider`)
- `src/components/` root — feature-level pieces (`QuestionCard`, `SortableQuestionCard`, `DifficultyBar`, `ChapterTagsBox`, `StepIndicator`, etc.)
- `src/components/dashboard/`, `src/components/modals/` — domain-specific components

If an existing component covers the use case (even partially), use it or extend it instead of creating a new one.

## 2. Use HeroUI components

If no existing component fits, reach for `@heroui/react` primitives:

```
Button, Input, Textarea, Select, Checkbox, Switch, Radio, Slider
Card, CardHeader, CardBody, CardFooter
Modal, ModalContent, ModalHeader, ModalBody, ModalFooter
Table, TableHeader, TableColumn, TableBody, TableRow, TableCell
Chip, Badge, Avatar, Tooltip, Popover, Dropdown
Tabs, Tab, Navbar, NavbarItem, Link
Progress, Spinner, Skeleton
Pagination, Divider, Image
```

Compose HeroUI pieces directly inside pages and feature components without wrapping them unless the wrapper adds real logic or reuse value.

## 3. Create a shared component

Only when neither existing components nor HeroUI primitives are sufficient:

- Place it in `src/components/common/` if it is generic and reusable across features.
- Place it in `src/components/<feature>/` if it is specific to one feature domain.
- Name it clearly (`ExamStatusBadge.tsx`, not `Badge2.tsx`).
- Keep it focused — one responsibility per component.

## 4. Never define components inside screen files

Screen files live in `src/pages/`. They must contain only:
- Layout/composition of imported components
- Page-level data fetching hooks
- Navigation logic

**Do not declare new React components (function or const arrow) inside a page file.** If you find yourself writing JSX-returning functions inside a page, extract them to `src/components/` first, then import.

## Checklist before writing any UI code

1. Did I search `src/components/` for an existing match?
2. Can HeroUI cover this without a new component?
3. If I must create a component, is it in `src/components/` (not inside a page)?
4. Is the page file left with only layout, data, and navigation logic?
