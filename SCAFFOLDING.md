# Angular Component Scaffolding

This project includes a scaffolding system to quickly generate new features following the established **List-Detail** pattern. Generated components use modern Angular features like `httpResource`, Signals-based forms, and the shared `AgGridTableComponent`.

## 🚀 Quick Start

To generate a new feature, run the following command from the project root:

```powershell
powershell.exe -ExecutionPolicy Bypass -File .\scripts\scaffold.ps1 -Name "featureName" -Plural "featureNames"
```

*Example:*
```powershell
powershell.exe -ExecutionPolicy Bypass -File .\scripts\scaffold.ps1 -Name "publisher" -Plural "publishers"
```

---

## 📖 End-to-End Example: "Publisher"

Follow these steps to fully implement a new "Publisher" feature.

### Step 1: Run Scaffolding
```powershell
powershell.exe -ExecutionPolicy Bypass -File .\scripts\scaffold.ps1 -Name "publisher" -Plural "publishers"
```
This creates:
- `src/app/features/publisher/publisher-list/` (Component & Template)
- `src/app/features/publisher/publisher-detail/` (Component & Template with Side Tiles)

### Step 2: Create the Model
Create `src/app/core/models/publisher.model.ts`:

```typescript
export interface Publisher {
  id: number;
  name: string;
  createdAt: string;
}

export interface PublisherRequest {
  name: string;
}
```

### Step 3: Register Routes
Add the new routes to `src/app/app.routes.ts`:

```typescript
// ... existing imports
{
  path: 'publishers',
  canActivate: [authGuard],
  loadComponent: () =>
    import('./features/publisher/publisher-list/publisher-list.component').then(m => m.PublisherListComponent),
},
{
  path: 'publishers/:id',
  canActivate: [authGuard],
  loadComponent: () =>
    import('./features/publisher/publisher-detail/publisher-detail.component').then(m => m.PublisherDetailComponent),
},
```

### Step 4: Add to Navbar (Optional)
Update `src/app/shared/components/navbar/navbar.component.html` to include a link to `/publishers`.

---

## 🛠️ Customizing Templates
If you want to change the base code for all future generated components, modify the templates in:
- `scripts/templates/list/`
- `scripts/templates/detail/`

The side tiles in the detail view are located in `detail.component.html.template` under the `<!-- Right Column: Side Tiles -->` section.
