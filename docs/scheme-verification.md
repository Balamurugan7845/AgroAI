# Agricultural Government Scheme Verification & CMS Workflow

## 1. Zero-Hallucination Policy

Government agricultural subsidies directly affect farmer livelihoods. AgroAI prohibits AI-hallucinated benefits, fabricated eligibility rules, or fictional application deadlines. All schemes featured in the platform are verified against official Government of Tamil Nadu (Agrisnet) and Central Ministry guidelines.

---

## 2. Scheme Editorial Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft : Content Manager Creates
    Draft --> Submitted : Submitted for Verification
    Submitted --> UnderReview : Agronomist / Expert Examines
    UnderReview --> Approved : Verification Passed
    Approved --> Published : Public Directory Visible
    Published --> NeedsVerification : Guidelines Expire / Annual Update
    NeedsVerification --> UnderReview : Re-audit Rules
    Published --> Archived : Scheme Sunset by Government
```

### State Definitions:
1. **Draft**: Initial entry by a Content Manager or Agricultural Officer.
2. **Submitted**: Awaiting verification by an authorized Agronomist or Department Administrator.
3. **Under Review**: Verification of eligibility thresholds, document requirements, and subsidy percentages against gazetted orders.
4. **Approved**: Officially signed off by an authorized Expert or Admin.
5. **Published**: Visible in public directory (`/schemes`) and processed by Scheme Eligibility Checkers.
6. **Needs Verification**: Flagged if verification timestamp exceeds 180 days or scheme guidelines change.
7. **Archived**: Formally closed or replaced by newer government programs.

---

## 3. Seeded Official Schemes (Tamil Nadu & Central)

1. **PM-KISAN**: Pradhan Mantri Kisan Samman Nidhi (₹6,000/year income support in 3 equal installments).
2. **PMFBY**: Pradhan Mantri Fasal Bima Yojana (Comprehensive crop insurance against non-preventable natural risks).
3. **Kalaignarin All-Village Integrated Agriculture Development Programme (KAVIADP)**: Government of Tamil Nadu holistic village farming and water revitalization mission.
4. **PMKSY - Per Drop More Crop**: Micro-irrigation subsidies (100% subsidy for small/marginal farmers, 75% for other farmers in Tamil Nadu).
5. **TN Free Agricultural Power Supply Scheme (TANGEDCO)**: 100% electricity tariff subsidy for agricultural pump sets.
6. **SMAM**: Sub-Mission on Agricultural Mechanization (Tractors, power tillers, and laser land leveler subsidies).

