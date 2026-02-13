# Dynamic Filter Component System

A type-safe, reusable dynamic filter system built with React 18, TypeScript, Vite, and a modern stack: **shadcn-style UI + Tailwind**, **React Hook Form** (with `useFieldArray`), **TanStack Query**, and **TanStack Router**. Filters are applied client-side to a local JSON dataset of 50+ employee records.

## Features

- **Dynamic filter builder**: Add/remove conditions, choose field, operator, and value per row.
- **Multi-type support**: Text, number, date (range), amount (range), single select, multi-select, boolean.
- **Operators per type**: Equals, Contains, Starts With, etc. (text); Greater Than, Between, etc. (number); Between (date/amount); Is / Is Not (select); In / Not In (multi-select); Is (boolean).
- **Client-side filtering**: AND between conditions, OR when multiple conditions share the same field. Nested paths (e.g. `address.city`) and array fields (e.g. `skills`) supported.
- **Sortable table**: Click column headers to sort. Displays total and filtered record counts.
- **Validation**: Per-condition validation on Apply; inline errors under inputs.

## Tech Stack

- **React 18** + **TypeScript** (strict)
- **Vite** (build and dev server)
- **Tailwind CSS v4** + shadcn-style components (Button, Input, Select, Table, Card, etc.)
- **React Hook Form** + `useFieldArray` for filter state
- **TanStack Query** for loading employee data
- **TanStack Router** (code-based route tree)
- **Lucide React** for icons

## Setup

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure (feature-based)

```
src/
  routes/           # TanStack Router: __root, index page
  features/
    filters/        # FilterBuilder, FilterRow, type-specific inputs
    table/          # DataTable, RecordCounts
    employees/      # useEmployees, fetchEmployees (TanStack Query)
  shared/
    ui/             # Button, Input, Select, Table, Card, etc.
    lib/
      filter-engine/  # types, field-definitions, operators, apply-filters, validation
  data/
    employees.json  # 50+ sample records
  router.tsx        # Route tree and createRouter
  main.tsx          # QueryClientProvider + RouterProvider
```

## Component Usage

### FilterBuilder

Used on the index page; receives the form instance, field definitions, and callbacks:

```tsx
const form = useForm<FilterFormValues>({ defaultValues: { conditions: [] } });

<FilterBuilder
  form={form}
  fieldDefinitions={fieldDefs}
  onApply={form.handleSubmit((values) =>
    setAppliedConditions(values.conditions)
  )}
  onClear={() => {
    form.reset({ conditions: [] });
    setAppliedConditions([]);
  }}
/>;
```

- **fieldDefinitions**: From `FIELD_DEFINITIONS` (or enriched via `setFieldOptionsFromData` for select options from data).
- **onApply**: Called when the user clicks Apply; validate and then set applied conditions.
- **onClear**: Resets form and applied conditions.

### DataTable & RecordCounts

```tsx
const filtered = useMemo(
  () => applyFilters(employees, appliedConditions, fieldDefs),
  [employees, appliedConditions, fieldDefs]
);

<RecordCounts total={employees.length} filtered={filtered.length} />
<DataTable data={filtered} />
```

### Filter engine (shared/lib/filter-engine)

- **applyFilters(data, conditions, fieldDefs)**: Returns filtered array. AND between different fields; OR for multiple conditions on the same field.
- **getOperatorsForFieldType(type)**, **getDefaultOperator(type)**: Operator options per field type.
- **getFieldDefinition(key, fieldDefs)**: Lookup field config.
- **validateCondition(condition, fieldDefs)**, **validateConditions(conditions, fieldDefs)**: For form validation.

## Data Source

Employee data is loaded from `src/data/employees.json` (52 records) via a dynamic import in `features/employees/api/employees-api.ts`. TanStack Query caches it under the `['employees']` query key. No separate mock API server is required; the same pattern can be swapped for a real API later.

## Deploy

Build and deploy the `dist/` folder to Vercel, Netlify, or any static host:

```bash
npm run build
# Deploy the contents of dist/
```
