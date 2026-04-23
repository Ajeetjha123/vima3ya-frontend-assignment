# Task 1 — Reusable Form System with Scroll Navigation

A single-page React.js web application featuring a structured multi-section form with a scroll-synced sidebar navigation, built with Vite and Formik.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm v9 or higher

### Installation & Development

```bash
git clone <your-repo-url>
cd task1

npm install

npm run dev
```

The app will be available at `http://localhost:5173` by default.

### Other Scripts

| Command           | Description                          |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the Vite development server    |
| `npm run build`   | Build the project for production     |
| `npm run preview` | Preview the production build locally |
| `npm run lint`    | Run ESLint across the project        |

---

## 🛠️ Tech Stack

| Tool                          | Version | Purpose                            |
| ----------------------------- | ------- | ---------------------------------- |
| [React](https://react.dev/)   | ^19.2.5 | UI framework                       |
| [Vite](https://vitejs.dev/)   | ^8.0.10 | Build tool & dev server            |
| [Formik](https://formik.org/) | —       | Form state management & validation |

---

## 📐 Features

### Two-Column Layout

- **Left column** — Fixed sidebar with 4 navigation bullets (Section A, B, C, D)
- **Right column** — Vertically scrollable area containing the 4 form sections

### Form Sections

Each section includes a visible heading and 2–3 relevant input fields:

| Section | Label           | Contents                              |
| ------- | --------------- | ------------------------------------- |
| A       | Personal Info   | Name, email, phone, etc.              |
| B       | Address Details | Street, city, postal code, etc.       |
| C       | Account Setup   | Username, password, preferences, etc. |
| D       | Confirmation    | Review / additional details           |

### Reusable `<FormField />` Component

A single, flexible form field component built on top of Formik, accepting the following props:

| Prop           | Type                               | Description                    |
| -------------- | ---------------------------------- | ------------------------------ |
| `name`         | `string`                           | Field key in Formik state      |
| `value`        | `string`                           | Current field value            |
| `placeholder`  | `string`                           | Input placeholder text         |
| `validator`    | `"email" \| "phone" \| "required"` | Optional preset validator type |
| `errorMessage` | `string`                           | Optional custom error message  |

> If neither `validator` nor `errorMessage` is provided, the field defaults to a `"This field is required"` rule.

### Validation Behaviour

- ❌ Errors do **not** show while the user is typing
- ❌ Errors do **not** show when an input gains focus
- ✅ Errors **only** appear after the user clicks **Submit**
- 🔄 After a submission attempt, errors update **live** as the user corrects them

### Auto-Trigger & Shimmer Loader

- Once all required fields across all 4 sections are filled and valid, `onFormComplete()` is called automatically
- `onFormComplete()` re-triggers on every subsequent change as long as the form remains valid
- Triggers a **shimmer/skeleton loader** that stays visible for **3 seconds**, simulating an API call

### Cumulative Bullet Highlighting

The sidebar bullets highlight progressively as the user scrolls — and **stay highlighted** once a section has been passed:

| Scroll Position   | Highlighted Bullets |
| ----------------- | ------------------- |
| Section A in view | A                   |
| Section B in view | A, B                |
| Section C in view | A, B, C             |
| Section D in view | A, B, C, D          |

---

## 📁 Project Structure

```
task1/
├── public/
├── src/
│   ├── components/
│   │   ├── FormField.jsx       # Reusable Formik-based input component
│   │   ├── Sidebar.jsx         # Fixed sidebar with scroll-synced bullets
│   │   ├── SecShimmerLoader.jsx      # Skeleton/shimmer loader component
│   │
│   │
│   │
│   │
│   ├── App.jsx                 # Root component — layout & scroll logic
│   ├── main.jsx                # React entry point
│   └── index.css               # Global styles
├── index.html
├── vite.config.js
├── package.json
└── README.md
```

---

## 📋 Assessment Requirements Checklist

- [x] Two-column layout with fixed sidebar and scrollable form area
- [x] 4 form sections with relevant fields and visible headings
- [x] Reusable `<FormField />` component with Formik integration
- [x] Preset validators: `email`, `phone`, `required`
- [x] Default required validation when no validator is specified
- [x] Errors appear only after Submit, then update live
- [x] `onFormComplete()` auto-triggers when all fields are valid
- [x] `onFormComplete()` re-triggers on subsequent valid changes
- [x] Shimmer/skeleton loader on `onFormComplete()` (3 seconds)
- [x] Cumulative, sticky sidebar bullet highlighting on scroll
- [x] Runs with `npm install && npm run dev`
- [x] Built with Vite

---

## 📄 License

This project was created as part of a front-end assessment. Not intended for production use.
