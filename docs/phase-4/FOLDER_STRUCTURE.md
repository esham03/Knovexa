# KnowSphere — Frontend Folder Structure

**Document ID:** `KS-P4-002`  
**Phase:** Phase 4 — React Frontend Foundation  
**Last Updated:** 2026-12-24  

---

```text
C:\KnowSphere\frontend\src\
├── api/
│   └── client.js                    # Centralized Axios instance + interceptors
├── assets/                          # Preserved initial Vite template assets
├── components/
│   ├── common/                      # Avatar, Badge, BrandLogo, Button, Dropdown, IconButton, Tabs, Tooltip
│   ├── feedback/                    # EmptyState, ErrorBoundary, ErrorState, LoadingSpinner, Modal, ProgressBar, Skeleton, Toast
│   ├── forms/                       # Input, SearchInput, Select
│   ├── glass/                       # GlassCard, GlassPanel
│   ├── layout/                      # Footer, PageHeader
│   └── navigation/                  # Breadcrumbs, NotificationBell, Pagination, PublicNavbar, ThemeToggle
├── config/
│   ├── env.js                       # Centralized VITE_* public config
│   ├── navigation.js                # ROUTES, PUBLIC/STUDENT/ADMIN nav items, USER_ROLES
│   └── queryKeys.js                 # Canonical TanStack Query key factories
├── context/                         # Preserved empty Phase 2 folder
├── contexts/
│   └── index.js                     # React Context definitions
├── hooks/
│   └── index.js                     # useTheme, useAuth, useNotifications, useToast, useRealtime, useLiveUpdates
├── layouts/
│   ├── AdminLayout.jsx
│   ├── PublicLayout.jsx
│   └── StudentLayout.jsx
├── pages/
│   ├── about/AboutPage.jsx
│   ├── admin/AdminPage.jsx
│   ├── articles/ArticlesPage.jsx, ArticleDetailPage.jsx
│   ├── auth/LoginPage.jsx, RegisterPage.jsx
│   ├── categories/CategoriesPage.jsx, CategoryDetailPage.jsx
│   ├── current-affairs/CurrentAffairsPage.jsx
│   ├── dashboard/DashboardPage.jsx
│   ├── home/HomePage.jsx            # Preserves API health check + Orchestrator status
│   ├── not-found/NotFoundPage.jsx
│   └── quizzes/QuizzesPage.jsx, QuizDetailPage.jsx
├── preview/
│   └── DesignSystemPreview.jsx      # Preserved Phase 3 showcase
├── providers/
│   ├── AppProviders.jsx
│   ├── AuthProvider.jsx
│   ├── NotificationProvider.jsx
│   ├── RealtimeProvider.jsx
│   ├── ThemeProvider.jsx
│   └── ToastProvider.jsx
├── routes/
│   ├── AppRouter.jsx
│   ├── ProtectedRoute.jsx
│   └── RoleRoute.jsx
├── services/
│   └── realtime/
│       ├── index.js
│       ├── LiveUpdateOrchestrator.js
│       ├── WebSocketClient.js
│       ├── eventRegistry.js
│       ├── realtimeConfig.js
│       └── reconnectManager.js
├── styles/
│   └── globals.css                  # Phase 3 single source of truth tokens
├── tests/
│   └── realtime.test.js             # Node built-in unit tests (9/9 passing)
├── utils/
│   ├── apiError.js
│   └── cn.js
├── App.css                          # Preserved from initial scaffold
├── App.jsx
├── index.css
└── main.jsx
```
