# Copilot Instructions - AllMaxTools Frontend

## Architecture Overview

Angular 19 standalone components frontend with PrimeNG UI library, connecting to a FastAPI backend. Uses role-based access control with JWT authentication.

### Key Directories
- `src/app/components/auth/` - Protected routes requiring authentication
- `src/app/components/noauth/` - Public routes (login, landing)
- `src/app/services/` - Singleton services with barrel export (`app/services`)
- `src/app/guards/` - Route guards for auth and role-based access
- `src/app/models/` - TypeScript interfaces and enums

### Component Organization
- **NavComponent** (`auth/nav/`) - Main layout wrapper with sidebar navigation
- **Superadmin routes** (`auth/superadmin/`) - Super admin only features
- **Partner routes** (`auth/partner/`) - Sales and business partner features
- **Admin routes** (`auth/admin/`) - Company admin features

## Development Workflow

### Start Development
```bash
npm run dev          # Runs frontend + backend concurrently
npm start            # Frontend only (localhost:4200)
npm run backend:dev  # Backend only (localhost:8000)
```

### Environment Configuration
Environment files are **auto-generated** from `.env` via `generate-env.js`. Edit `.env`, not `environment.*.ts` directly.

Key environment flags:
- `skipAuthentication: true` - Bypass login for frontend development
- `disableHttpCalls: true` - Full offline mode (returns mock responses)
- `permanentBearerToken` - Use fixed JWT for API calls without login

## API Requests Reference

Use `frontend_requests.json` as the source of truth for endpoints and request shapes:
- File: `frontend_requests.json`
- Contains `authHeaders.Authorization` with a sample Bearer token for local testing.
- Endpoint base: `http://127.0.0.1:8181` (differs from `environment.apiUrl` which defaults to `http://localhost:8000`).
- Examples:
  - User: `GET /user/login/`, `GET /user/save/`, `GET /user/{id}`
  - Business Partner: `POST /businnespartner/save/`, `PUT /businnespartner/edit`, `GET /businnespartner/list/`, `GET /businnespartner/{id}`
  - Sales Order: `POST /salesorder/save`, `PUT /salesorder/edit`, `GET /salesorder/list`
  - Company: `GET /company/save/`, `GET /company/{id}`
- Payload samples available under `payloads.*` keys for composing request bodies.

Guidance:
- Align service methods (e.g., `SalesOrderService`, `UserService`) with method/URL in `frontend_requests.json`.
- If using `environment.apiUrl`, ensure it matches the JSON’s base (`127.0.0.1:8181`) when targeting that mock server.
- `authInterceptor` will append `Authorization: Bearer <token>`; for local mocks you can use `environment.permanentBearerToken` or the JSON’s `authHeaders`.

### Testing
```bash
npm run test:e2e           # All Playwright E2E tests
npm run test:e2e:ui        # Interactive UI mode
npm run test:e2e:login     # Login component tests only
npm run test:e2e:sales     # Sales order/list tests
npm run test              # Karma unit tests
```

## Code Patterns

### Service Imports
Use barrel export for services:
```typescript
import { AuthService, UserService, ThemeService } from 'app/services';
```

### Standalone Components
All components use `standalone: true`. Import PrimeNG modules directly in component:
```typescript
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InputTextModule]
})
```

### User Roles
```typescript
import { UserRole } from 'app/models/user.model';
// UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.PARTNER, UserRole.USER
```

### Route Guards
- `authGuard` - Requires authentication
- `superAdminGuard` - Super admin only
- `adminGuard` - Admin or super admin
- `partnerGuard` - Partner or super admin
- `salesGuard` - User, admin, or super admin

### HTTP Interceptor
`authInterceptor` automatically attaches JWT token from localStorage or `permanentBearerToken`.

## UI Framework

### PrimeNG + Tailwind
- PrimeNG 19 with custom Slate theme preset (`slate-preset.ts`)
- Tailwind CSS for utility classes
- PrimeFlex for grid layout
- Dark mode: toggle `.app-dark` class

### Locale
Brazilian Portuguese (`pt-BR`) is the default locale, registered in `app.config.ts`.

## E2E Test Patterns

Page Objects are in `tests/fixtures/page-objects.ts`. Test data in `tests/fixtures/test-data.ts`.

Default test credentials:
```typescript
email: 'superadmin@gmail.com'
password: '123123123'
```
