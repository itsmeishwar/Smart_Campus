---
name: admin-sidebar-logout-removed
description: Removed logout button from Admin sidebar to prevent overflow/responsive issues
metadata:
  type: project
---

Removed the logout button from the bottom of `Sidebar.jsx` (admin sidebar) so it no longer overflows outside when responsive. The topbar still provides logout. Related sidebar refs: `web/src/components/Sidebar.jsx`.