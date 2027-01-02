export const dashboardNavigation = {
  admin: [
    { label: 'Dashboard', path: '/admin/dashboard', icon: 'dashboard' },
    { label: 'Employees', path: '/admin/employees', icon: 'users' },
    { label: 'Attendance Reports', path: '/admin/reports', icon: 'report' },
  ],
  employee: [
    { label: 'Dashboard', path: '/employee/dashboard', icon: 'dashboard' },
    { label: 'Attendance History', path: '/employee/history', icon: 'history' },
  ],
}

export const pageTitles = {
  '/admin/dashboard': 'Admin Dashboard',
  '/admin/employees': 'Employees',
  '/admin/reports': 'Attendance Reports',
  '/employee/dashboard': 'Employee Dashboard',
  '/employee/history': 'Attendance History',
}
