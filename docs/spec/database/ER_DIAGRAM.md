# Logical ER diagram
```mermaid
erDiagram
 USERS ||--|| USER_PROFILES : has
 USERS ||--o{ USER_ROLES : holds
 ROLES ||--o{ USER_ROLES : grants
 ROLES ||--o{ ROLE_PERMISSIONS : includes
 PERMISSIONS ||--o{ ROLE_PERMISSIONS : allows
 ORGANISATIONS ||--o{ ORGANISATION_MEMBERS : includes
 USERS ||--o{ ORGANISATION_MEMBERS : joins
 USERS ||--o{ PROPERTIES : owns
 ORGANISATIONS o|--o{ PROPERTIES : manages
 PROPERTY_CATEGORIES ||--o{ PROPERTIES : classifies
 PROPERTIES ||--|| PROPERTY_LOCATIONS : located
 PROPERTIES ||--o{ PROPERTY_PRICES : priced
 PROPERTIES ||--o{ PROPERTY_IMAGES : has
 PROPERTIES ||--o{ PROPERTY_DOCUMENTS : evidence
 PROPERTIES ||--o{ PROPERTY_VERIFICATIONS : reviewed
 PROPERTY_VERIFICATIONS ||--o{ VERIFICATION_EVENTS : logs
 PROPERTIES ||--o{ PROPERTY_STATUS_HISTORY : changes
 PROJECTS ||--o{ PROJECT_BUILDINGS : contains
 PROJECT_BUILDINGS ||--o{ PROJECT_UNITS : contains
 USERS ||--o{ SAVED_PROPERTIES : saves
 PROPERTIES ||--o{ SAVED_PROPERTIES : saved
 PROPERTIES ||--o{ LEADS : receives
 USERS ||--o{ LEADS : initiates
 LEADS ||--o{ LEAD_ACTIVITIES : tracks
 LEADS ||--o{ APPOINTMENTS : requests
 CONVERSATIONS ||--o{ MESSAGES : contains
 USERS ||--o{ SUBSCRIPTIONS : holds
 SUBSCRIPTION_PLANS ||--o{ SUBSCRIPTIONS : defines
 SUBSCRIPTIONS ||--o{ PAYMENTS : charges
 PAYMENTS ||--o{ INVOICES : generates
 PAYMENTS ||--o{ REFUNDS : reverses
 USERS ||--o{ NOTIFICATIONS : receives
 USERS ||--o{ SUPPORT_TICKETS : opens
 USERS ||--o{ AUDIT_LOGS : actor
```
Conceptual cardinality; confirm actual optionality during approved schema design. IDs UUID, timestamps UTC, money integer paise, location geometry/geography with SRID 4326, private exact and separate public approximated coordinate. Check owner/org on every query. See initial SQL draft and registry.
