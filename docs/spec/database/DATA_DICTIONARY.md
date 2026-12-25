# Entity catalog (logical)
All persistent tables use UUID or composite keys, timestamps when meaningful, FK constraints and explicit retention. Domain-specific columns below must be finalized before migration.

| Entity | Used in modules | Default scope |
|---|---|---|
| ai_runs | 29 | Private or scoped operational access |
| amenities | 6 | Published projection where permitted |
| analytics_events | 38 | Private or scoped operational access |
| appointments | 14, 16, 17, 23 | Private or scoped operational access |
| articles | 36 | Published projection where permitted |
| audit_logs | 4, 25, 39, 40 | Private or scoped operational access |
| auth_sessions | 2 | Private or scoped operational access |
| consent_records | 2 | Private or scoped operational access |
| content_pages | 1, 36 | Published projection where permitted |
| conversations | 22 | Private or scoped operational access |
| invoices | 32 | Private or scoped operational access |
| lead_activities | 21 | Private or scoped operational access |
| leads | 14, 15, 16, 17, 18, 19, 21, 38 | Private or scoped operational access |
| leases | 17 | Private or scoped operational access |
| messages | 22 | Private or scoped operational access |
| moderation_flags | 30 | Private or scoped operational access |
| notification_preferences | 3, 34 | Private or scoped operational access |
| notifications | 23, 34 | Private or scoped operational access |
| organisation_members | 18 | Private or scoped operational access |
| organisations | 18 | Private or scoped operational access |
| payments | 31, 32, 33, 38 | Private or scoped operational access |
| permissions | 4 | Private or scoped operational access |
| privacy_requests | 3, 40 | Private or scoped operational access |
| project_buildings | 20 | Private or scoped operational access |
| project_units | 19, 20 | Private or scoped operational access |
| projects | 19, 20 | Published projection where permitted |
| promotions | 15, 33 | Private or scoped operational access |
| properties | 1, 5, 7, 8, 9, 13, 15, 17, 18, 26, 29 | Published projection where permitted |
| property_attributes | 5, 6 | Private or scoped operational access |
| property_categories | 6 | Published projection where permitted |
| property_comparisons | 13 | Private or scoped operational access |
| property_documents | 24, 25 | Private or scoped operational access |
| property_floorplans | 10, 11 | Private or scoped operational access |
| property_images | 9, 10 | Private or scoped operational access |
| property_locations | 7, 8 | Private or scoped operational access |
| property_prices | 5, 7, 9, 26 | Published projection where permitted |
| property_status_history | 5 | Private or scoped operational access |
| property_subcategories | 6 | Private or scoped operational access |
| property_verifications | 9, 24 | Private or scoped operational access |
| property_videos | 10, 11 | Private or scoped operational access |
| refunds | 32 | Private or scoped operational access |
| reports | 22, 35, 39, 40 | Private or scoped operational access |
| reviews | 35 | Private or scoped operational access |
| role_permissions | 4 | Private or scoped operational access |
| roles | 4 | Private or scoped operational access |
| saved_properties | 12, 14, 16 | Private or scoped operational access |
| saved_searches | 7, 14, 29 | Private or scoped operational access |
| service_providers | 37 | Private or scoped operational access |
| service_requests | 37 | Private or scoped operational access |
| subscription_plans | 31 | Private or scoped operational access |
| subscriptions | 18, 31 | Private or scoped operational access |
| support_tickets | 40 | Private or scoped operational access |
| system_settings | 39 | Private or scoped operational access |
| user_profiles | 3 | Private or scoped operational access |
| user_roles | 4 | Private or scoped operational access |
| users | 2, 39 | Private or scoped operational access |
| valuations | 26 | Private or scoped operational access |
| verification_events | 24, 30 | Private or scoped operational access |
