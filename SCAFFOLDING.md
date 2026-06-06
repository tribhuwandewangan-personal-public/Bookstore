# Angular Component Schematics

This project uses **Angular Schematics** to generate new features following the established **List-Detail** pattern.

## 🚀 Usage

To generate a new feature, run the following command from the project root:

```powershell
npm run schematics:feature -- --name="featureName" --plural="featureNames"
```

*Example:*
```powershell
npm run schematics:feature -- --name="publisher" --plural="publishers"
```

### Options
- `--name`: (Required) The singular name of the feature (e.g., `book`).
- `--plural`: (Optional) The plural name of the feature (defaults to `{name}s`).
- `--dry-run`: (Optional) Preview the changes without writing any files.

---

## 📖 End-to-End Example: "Publisher"

### Step 1: Run Schematic
```powershell
npm run schematics:feature -- --name="publisher" --plural="publishers"
```
This will:
1.  Compile the schematic source code.
2.  Generate `src/app/features/publisher/publisher-list/`
3.  Generate `src/app/features/publisher/publisher-detail/` (with Side Tiles)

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

---

## 🛠️ Development & Templates

The schematics source code and templates are located in `tools/schematics/src`.

### Building
The schematic is automatically compiled when you run the `schematics:feature` script. You can manually compile it using:
```powershell
npm run schematics:build
```

### Templates
Modify the base code in:
- `tools/schematics/src/feature/files/`
