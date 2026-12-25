# Permission policy
R=published read; C=registration only; RW=scoped read/write for listed workflow; A=explicit approval capability within assigned scope; OWN=self-service only; —=deny. These are design-level grants, not blanket CRUD. Every endpoint needs operation-level permission, owner/org or assignment check, and sensitive document consent. Deny by default. Admin access does not imply unrestricted private documents. Multiple roles are union of authorized grants only, never scope bypass. Test cross-organization and self-escalation for every mutation.

- **Guest**: public read
- **Registered buyer**: own account and enquiries
- **Property seller**: own listings and leads
- **Tenant**: own account and rental enquiries
- **Landlord**: own rental listings
- **Property owner**: own listings and authorized documents
- **Property investor**: own account, public market data
- **Real estate agent**: assigned listings/leads in own organization
- **Broker**: assigned listings/leads in own organization
- **Agency manager**: own organization, assigned team
- **Builder**: own organization projects
- **Project developer**: own organization projects
- **Property manager**: delegated properties
- **Property verification officer**: assigned review evidence only
- **Legal service provider**: explicitly consented request
- **Finance and billing officer**: authorized finance records
- **Customer support executive**: assigned tickets, redacted records
- **Content manager**: public editorial content
- **Administrator**: delegated operational permissions
- **Super administrator**: security-sensitive platform operations with MFA and audit
