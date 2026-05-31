## Angular 22 Project Setup Commands

---

### 1 — Create the project

```bash
ng new bookstore-ui --style=scss --ssr=false --routing=true
cd bookstore-ui
```

---

### 2 — Angular Material + CDK

```bash
ng add @angular/material
```

Choose any theme — we'll override with DaisyUI. Say yes to typography and animations.

---

### 3 — Tailwind + DaisyUI

```bash
npm install daisyui@latest tailwindcss@latest @tailwindcss/postcss@latest postcss@latest --force
```

---

### 4 — AG Grid

```bash
npm install ag-grid-angular ag-grid-community
```

---

### 5 — Dev dependencies

```bash
npm install -D prettier
```

---

### 6 — Verify everything installed

```bash
npm list ag-grid-angular ag-grid-community @angular/material @angular/cdk daisyui tailwindcss
```

---

### 7 — Check Angular version

```bash
ng version
```

---


Good. Now let's wire up the config files.

---

## 1 — Tailwind + DaisyUI in `.postcssrc.json`

If you don't have `vite.config.ts`, create it in the project root:

```ts
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [tailwindcss()],
});
```

---

## 2 — Add Tailwind + DaisyUI to `styles.scss`

Replace everything in `src/styles.scss`:

```scss
@import "tailwindcss";
@plugin "daisyui";
```

---

## 3 — Add DaisyUI theme to `index.html`

In `src/index.html` add `data-theme` to the html tag:

```html
<html lang="en" data-theme="light">
```

---

## 4 — AG Grid styles in `angular.json`

Find the `styles` array in `angular.json` and add:

```json
"styles": [
  "src/styles.scss",
  "node_modules/ag-grid-community/styles/ag-grid.css",
  "node_modules/ag-grid-community/styles/ag-theme-quartz.css"
]
```

---

## 5 — Configure `app.config.ts`

Replace `src/app/app.config.ts`:

```ts
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withFetch()),
    provideAnimationsAsync(),
  ],
};
```

---

## 6 — Run the app

```bash
ng serve
```

Visit `http://localhost:4200` — you should see the default Angular page with no errors in the console.

---

Tell me when it runs cleanly and paste any console errors if they appear. Then we'll build the first feature — **login page** using signal forms and DaisyUI.



```
// 1. model signal
readonly model = signal({ field: '' });

// 2. form schema
readonly myForm = form(this.model, (schema) => {
  required(schema.field, { message: '...' });
});

// 3. submit
async onSubmit(event: Event) {
  event.preventDefault();
  if (!this.myForm().valid()) return;
  await firstValueFrom(this.service.doSomething(this.model()));
}

// 4. error helpers
fieldErrors() {
  return this.myForm.field()?.errors()?.[0];
}
```