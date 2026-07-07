# TODO - Church Management System (React Native)

## Step 1: Data store + CRUD foundation
- [x] Create in-memory data store for churches, members, staff permissions, announcements, events, attendance, donations
- [x] Add CRUD + assignment/transfer functions
- [x] Provide a React `StoreContext` wrapper to use CRUD from screens




## Step 2: Auth hardening + session persistence
- [ ] Update `AuthContext` to persist session via AsyncStorage
- [ ] Ensure role is stored and Super Admin cannot be modified from UI

## Step 3: Role-based navigation + protected routes
- [ ] Update `App.tsx` to enforce RBAC on tabs/screens
- [ ] Ensure logout clears persisted session and returns to Login

## Step 4: Upgrade Super Admin Dashboard
- [ ] Update `DashboardScreen` cards/charts: totals for churches, members, donations, attendance, upcoming events
- [ ] Use church-themed modern UI + dark mode

## Step 5: Church Management full CRUD
- [ ] Upgrade `ChurchManagementScreen` to support create/edit/delete churches (modal/forms)
- [ ] Implement search/filter

## Step 6: Member Management + Assignment
- [ ] Upgrade `MemberAssignmentScreen` to support assign/reassign/transfer between churches
- [ ] Add search/filter

## Step 7: Permissions enforcement per role
- [ ] Implement view-only for Church Members (their own church)
- [ ] Implement limited actions for Church Staff based on permissions

## Step 8: Run & verify
- [ ] Install/verify dependencies
- [ ] Start Metro + run Android build, test login + flows

