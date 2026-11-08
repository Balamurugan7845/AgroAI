# AgroAI Role-Based Access Control (RBAC) Specification

## 1. Role Hierarchy

AgroAI implements a strict 6-tier Role-Based Access Control matrix enforced in the FastAPI backend via `require_permission(permission_str)`. Frontend buttons never act as the sole boundary of security.

| Role | Target Persona | Scope & Authority |
| :--- | :--- | :--- |
| **Super Admin** | Platform Owner / Lead Engineer | Complete platform authority; manage system settings, security logs, integrations, and user roles. Last Super Admin cannot be deleted. |
| **Admin** | Agricultural Department Officer / Portal Admin | Operates schemes CMS, reviews farmer applications, moderates content, and views regional analytics. |
| **Agricultural Expert** | TNAU Agronomist / Extension Specialist | Reviews soil/crop recommendations, answers farmer diagnostic queries with prescriptions, and verifies scheme accuracy. |
| **Content Manager** | Technical Writer / Documentation Lead | Creates scheme drafts, updates eligibility rules, uploads guidelines, and submits content for administrative approval. |
| **Farmer** | Agricultural Producer (Default Role) | Manages own farms, plots, document vault, daily diary, input stock, and views personalized recommendations. |
| **Support Staff** | Helpdesk Agent | Handles farmer support tickets, guides users through navigation, and escalates unresolved agricultural questions. |

---

## 2. Granular Permissions Registry

```python
ROLE_PERMISSIONS = {
    "super_admin": [
        "users.read", "users.manage", "roles.read", "roles.manage",
        "schemes.read", "schemes.create", "schemes.update", "schemes.review", "schemes.publish", "schemes.archive",
        "knowledge.read", "knowledge.manage",
        "ai.settings.read", "ai.settings.manage", "ai.analytics.read",
        "farms.read_own", "farms.manage_own",
        "applications.read_own", "applications.manage_own",
        "reports.read", "audit_logs.read", "support.manage_assigned"
    ],
    "admin": [
        "users.read", "users.manage",
        "schemes.read", "schemes.create", "schemes.update", "schemes.review", "schemes.publish", "schemes.archive",
        "knowledge.read", "knowledge.manage",
        "ai.analytics.read",
        "farms.read_own", "farms.manage_own",
        "applications.read_own", "applications.manage_own",
        "reports.read", "audit_logs.read", "support.manage_assigned"
    ],
    "expert": [
        "schemes.read", "schemes.review", "knowledge.read", "knowledge.manage",
        "reports.read", "farms.read_own", "farms.manage_own"
    ],
    "content_manager": [
        "schemes.read", "schemes.create", "schemes.update", "knowledge.read", "knowledge.manage"
    ],
    "farmer": [
        "schemes.read", "farms.read_own", "farms.manage_own",
        "applications.read_own", "applications.manage_own", "reports.read"
    ],
    "support": [
        "schemes.read", "support.manage_assigned", "users.read"
    ]
}
```

---

## 3. Enforcement Mechanisms

1. **Dependency Injection**:
   ```python
   @router.post("/schemes", dependencies=[Depends(require_permission("schemes.create"))])
   def admin_create_scheme(...)
   ```
2. **Resource Ownership Gate**:
   Users requesting farm plots or private documents are validated against `item.user_id == current_user.id` unless possessing platform-level audit authority.
3. **Audit Trail Logging**:
   All privileged state mutations (role assignment, scheme publication, document deletion) create an immutable row in `audit_logs` with the actor's IP address and timestamp.

