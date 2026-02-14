# Specification

## Summary
**Goal:** Pivot the existing app UI into “CivicFix Lite,” a civic issue reporting experience with browsing available to anonymous users and reporting gated behind Internet Identity sign-in.

**Planned changes:**
- Update navigation and screens to support: Recent Issues, Map, Submit Issue (authenticated), and My Reports (authenticated).
- Enforce access rules: allow anonymous browsing of Recent Issues and Map; require sign-in to submit an issue and to view My Reports.
- Implement a manual location picker for issue submission using latitude/longitude (no GPS auto-detection).
- Ensure all user-facing text is in English.

**User-visible outcome:** Users can browse recent civic issues and view them on a map without signing in; after signing in with Internet Identity, they can submit a new issue with a manually selected latitude/longitude and view their own submitted reports.
