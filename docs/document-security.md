# AgroAI Document Vault & Security Architecture

## 1. Zero-Trust Storage Principles

The **Farmer Document Vault** provides a secure repository where sensitive identity, land, and financial papers can be uploaded once and mapped across government subsidy applications without repeated physical submission.

### Core Safeguards:
1. **Isolated Storage**: Documents are saved in protected internal file directories outside the public web root (`backend/uploads/documents/`). No unauthenticated direct URLs exist.
2. **Access-Controlled Streaming**: Downloads and inline views occur strictly via authenticated endpoints (`GET /api/v1/documents/{id}/download`) which verify user ownership and stream bytes with explicit MIME headers.
3. **Sensitive Number Masking**: Aadhaar cards, bank account numbers, and land patta numbers are masked during ingest (e.g. `XXXX-XXXX-4921`, `TN-PATTA-***89`) to avoid plain-text leakage in logs or user interfaces.
4. **Access Audit Logging**: Every view, download, scheme match, or deletion writes a permanent record into `document_access_logs` tracking the user, timestamp, and IP address.
5. **No Blind External Sharing**: Documents are never automatically transmitted to third parties without explicit farmer opt-in and consent.

---

## 2. Document Lifecycle

```mermaid
flowchart LR
    A["Farmer Upload (PDF/Image)"] --> B["MIME & Magic Byte Validation"]
    B --> C["Simulated OCR & Field Masking"]
    C --> D["Storage in Vault & Access Logging"]
    D --> E["1-Click Scheme Eligibility Matching"]
```

---

## 3. Supported Categories

- **Identity**: Aadhaar Card, Voter ID, Farmer Registration Card, PAN Card.
- **Land Records**: Patta & Chitta, Adangal, FMB Field Measurement Book, Lease Deed.
- **Bank Records**: Bank Passbook, Cancelled Cheque.
- **Agricultural**: Soil Health Card, Crop Insurance Policy, Seed Certification.
- **Eligibility**: Community Certificate, Small/Marginal Farmer Certificate.

