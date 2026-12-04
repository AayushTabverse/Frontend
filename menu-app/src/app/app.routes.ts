import { Routes } from '@angular/router';
import { adminGuard, permissionGuard, subscriptionGuard, premiumGuard, subdomainMatch, mainDomainMatch } from './guards/auth.guard';

export const routes: Routes = [
  // ── Subdomain: show tenant website at root URL ──
  {
    path: '',
    loadComponent: () => import('./customer/tenant-website/tenant-website.component').then(m => m.TenantWebsiteComponent),
    pathMatch: 'full',
    canMatch: [subdomainMatch]
  },
  // ── Main domain: show landing page ──
  {
    path: '',
    loadComponent: () => import('./landing/landing.component').then(m => m.LandingComponent),
    pathMatch: 'full',
    canMatch: [mainDomainMatch]
  },

  // ── Customer Routes (public, no auth) ──
  {
    path: 'menu/:tenantId/:tableId',
    loadComponent: () => import('./customer/menu/menu.component').then(m => m.MenuComponent)
  },
  {
    path: 'cart',
    loadComponent: () => import('./customer/cart/cart.component').then(m => m.CartComponent)
  },
  {
    path: 'checkout',
    loadComponent: () => import('./customer/checkout/checkout.component').then(m => m.CheckoutComponent)
  },
  {
    path: 'order-tracking/:orderId',
    loadComponent: () => import('./customer/order-tracking/order-tracking.component').then(m => m.OrderTrackingComponent)
  },
  {
    path: 'table-orders/:tableId',
    loadComponent: () => import('./customer/table-orders/table-orders.component').then(m => m.TableOrdersComponent)
  },
  {
    path: 'ar/:itemId',
    loadComponent: () => import('./customer/ar-view/ar-view.component').then(m => m.ArViewComponent)
  },

  {
    path: 'waitlist/join/:tenantId',
    loadComponent: () => import('./customer/waitlist-join/waitlist-join.component').then(m => m.WaitlistJoinComponent)
  },
  {
    path: 'reservation/:id',
    loadComponent: () => import('./customer/reservation-status/reservation-status.component').then(m => m.ReservationStatusComponent)
  },
  {
    path: 'waitlist/status/:entryId',
    loadComponent: () => import('./customer/waitlist-status/waitlist-status.component').then(m => m.WaitlistStatusComponent)
  },

  // ── Tenant Public Website (subdomain or path-based) ──
  {
    path: 'website/:tenantId',
    loadComponent: () => import('./customer/tenant-website/tenant-website.component').then(m => m.TenantWebsiteComponent)
  },

  // ── Admin Routes (auth required) ──
  {
    path: 'admin/login',
    loadComponent: () => import('./admin/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'admin/register',
    loadComponent: () => import('./admin/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'admin/subscription',
    loadComponent: () => import('./admin/subscription/subscription.component').then(m => m.SubscriptionComponent),
    canActivate: [adminGuard, permissionGuard],
    data: { permission: 'subscription' }
  },
  {
    path: 'admin',
    loadComponent: () => import('./shared/components/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    canActivate: [adminGuard, subscriptionGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./admin/dashboard/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [permissionGuard],
        data: { permission: 'dashboard' }
      },
      {
        path: 'accounting',
        loadComponent: () => import('./admin/accounting/accounting.component').then(m => m.AccountingComponent),
        canActivate: [permissionGuard],
        data: { permission: 'accounting' }
      },
      {
        path: 'purchases',
        loadComponent: () => import('./admin/purchases/purchases.component').then(m => m.PurchasesComponent),
        canActivate: [permissionGuard],
        data: { permission: 'purchases' }
      },
      {
        path: 'customers',
        loadComponent: () => import('./admin/customers/customers.component').then(m => m.CustomersComponent),
        canActivate: [permissionGuard],
        data: { permission: 'customers' }
      },
      {
        path: 'rooms',
        loadComponent: () => import('./admin/rooms/rooms.component').then(m => m.RoomsComponent),
        canActivate: [permissionGuard],
        data: { permission: 'rooms' }
      },
      {
        path: 'notifications',
        loadComponent: () => import('./admin/notifications/notifications.component').then(m => m.NotificationsComponent),
        canActivate: [permissionGuard],
        data: { permission: 'notifications' }
      },
      {
        path: 'menu',
        loadComponent: () => import('./admin/menu-management/menu-management.component').then(m => m.MenuManagementComponent),
        canActivate: [permissionGuard],
        data: { permission: 'menu' }
      },
      {
        path: 'orders',
        loadComponent: () => import('./admin/orders/orders.component').then(m => m.OrdersComponent),
        canActivate: [permissionGuard],
        data: { permission: 'orders' }
      },
      {
        path: 'tables',
        loadComponent: () => import('./admin/tables/tables.component').then(m => m.TablesComponent),
        canActivate: [permissionGuard],
        data: { permission: 'tables' }
      },
      {
        path: 'waitlist',
        loadComponent: () => import('./admin/waitlist/waitlist.component').then(m => m.WaitlistComponent),
        canActivate: [permissionGuard],
        data: { permission: 'waitlist' }
      },
      {
        path: 'reservations',
        loadComponent: () => import('./admin/reservations/reservations.component').then(m => m.ReservationsComponent),
        canActivate: [permissionGuard],
        data: { permission: 'reservations' }
      },
      {
        path: 'website',
        loadComponent: () => import('./admin/website-editor/website-editor.component').then(m => m.WebsiteEditorComponent),
        canActivate: [permissionGuard],
        data: { permission: 'website' }
      },
      {
        path: 'settings',
        loadComponent: () => import('./admin/settings/settings.component').then(m => m.SettingsComponent),
        canActivate: [permissionGuard],
        data: { permission: 'settings' }
      },
      {
        path: 'bills',
        loadComponent: () => import('./admin/bills/bills.component').then(m => m.BillsComponent),
        canActivate: [permissionGuard],
        data: { permission: 'bills' }
      },
      {
        path: 'dues',
        loadComponent: () => import('./admin/dues/dues.component').then(m => m.DuesComponent),
        canActivate: [permissionGuard],
        data: { permission: 'dues' }
      },
      {
        path: 'staff',
        loadComponent: () => import('./admin/staff/staff.component').then(m => m.StaffComponent),
        canActivate: [permissionGuard],
        data: { permission: 'staff' }
      },
      {
        path: 'analytics',
        loadComponent: () => import('./admin/analytics/analytics.component').then(m => m.AnalyticsComponent),
        canActivate: [permissionGuard],
        data: { permission: 'analytics' }
      },
      {
        path: 'assistant',
        loadComponent: () => import('./admin/assistant/assistant.component').then(m => m.AssistantComponent),
        canActivate: [permissionGuard],
        data: { permission: 'assistant' }
      },
      {
        path: 'ai-marketing',
        loadComponent: () => import('./admin/ai-marketing/ai-marketing.component').then(m => m.AiMarketingComponent),
        canActivate: [permissionGuard, premiumGuard],
        data: { permission: 'aiMarketing' }
      },
      {
        path: 'reviews',
        loadComponent: () => import('./admin/reviews/reviews.component').then(m => m.ReviewsComponent),
        canActivate: [permissionGuard, premiumGuard],
        data: { permission: 'reviews' }
      },
      {
        path: 'inventory',
        loadComponent: () => import('./admin/inventory/inventory.component').then(m => m.InventoryComponent),
        canActivate: [permissionGuard, premiumGuard],
        data: { permission: 'inventory' }
      }
    ]
  },
  // ── Waiter Dashboard ──
  {
    path: 'waiter',
    loadComponent: () => import('./waiter/waiter-dashboard.component').then(m => m.WaiterDashboardComponent),
    canActivate: [permissionGuard],
    data: { permission: 'takeOrder' }
  },

  // ── Room Service (hotel attendants' delivery queue) ──
  {
    path: 'room-service',
    loadComponent: () => import('./room-service/room-service.component').then(m => m.RoomServiceComponent),
    canActivate: [permissionGuard],
    data: { permission: 'roomService' }
  },

  // ── Print Station (counter PC, prints KOTs) ──
  {
    path: 'print-station',
    loadComponent: () => import('./print-station/print-station.component').then(m => m.PrintStationComponent),
    canActivate: [permissionGuard],
    data: { permission: 'printStation' }
  },

  // ── Kitchen Display ──
  {
    path: 'kitchen',
    loadComponent: () => import('./kitchen/kitchen.component').then(m => m.KitchenComponent),
    canActivate: [permissionGuard],
    data: { permission: 'kitchen' }
  },

  // ── Default ──
  { path: '**', redirectTo: '' }
];
