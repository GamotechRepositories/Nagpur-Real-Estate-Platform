# Zameen Par — Client Review Reference (Data Formats & Initial Legal Drafts)

This document summarizes the standardized formats, verification rules, and initial legal drafts implemented across **Backend**, **Admin Portal**, **Mobile App (Flutter)**, and **Web App (Frontend)** for client review and approval.

---

## 1. Standardized Property Data Format (`GET /api/v1/templates/formats`)

| Section | Fields | Notes / Rules |
|---|---|---|
| **1. Classification & Transaction** | `title`, `transactionType` (`BUY` / `RENT` / `LAND`), `category`, `landCategory` (`COMMERCIAL` / `RESIDENTIAL` / `AGRICULTURE`), `subtype`, `propertySource` (`COMPANY_OWNED` / `EXTERNAL_SOURCE`), `description` | `LAND` is restricted exclusively to Commercial, Residential, and Agriculture. |
| **2. Location & Address** | `localityName`, `subLocality`, `address`, `landmark`, `city`, `state`, `pincode`, `latitude`, `longitude` | Normalized address & 2dsphere geo-coordinates. |
| **3. Area & Structural Specs** | `areaSqFt`, `carpetAreaSqFt`, `builtUpAreaSqFt`, `plotAreaSqFt`, `roadWidthFt`, `bedrooms`, `bathrooms`, `balconies`, `furnishing`, `possessionStatus`, `facing` | For `LAND`, BHK is disabled (`0`) and replaced with Square Feet (`Sq.Ft`) selection. |
| **4. Pricing & Legal** | `price`, `priceUnit`, `priceNegotiable`, `ownershipType`, `approvedBy`, `surveyNumber`, `reraNumber` | Survey / Khasra / Gat No. linked to Land & survey card checks. |
| **5. Mandatory Verification Docs** | `documents.propertyTaxReceipt` (`url`, `docNumber`), `documents.electricityBill` (`url`, `consumerNumber`), `documents.surveyPropertyCard` (`url`, `cardNumber`) | All **3 documents mandatory** on non-draft submission. |
| **6. Verification Window & Source** | `verificationPeriodDays` (`7`), `verificationSubmittedAt`, `verificationDeadline`, `verificationStage`, `clientSellerDetails`, `externalSourceDetails` | Mandatory **7-day (168h) verification period** before listing goes live. |

---

## 2. Standardized Agent Company Details Format

Stored in `AgentProfile.companyDetails` and displayed in **Admin Agents**, **Flutter Agents Directory**, and **Web Agents Directory**:

- `companyName` — Legal registered entity name
- `entityType` — `PRIVATE_LIMITED`, `LLP`, `PARTNERSHIP`, `PROPRIETORSHIP`, `PUBLIC_LIMITED`, `INDIVIDUAL_BROKER`
- `gstNumber` — GSTIN
- `panNumber` — PAN
- `cinOrRegistrationNumber` — CIN / LLPIN / Firm Reg. No.
- `reraNumber` — MahaRERA Agent Registration No.
- `establishedYear` & `teamSize`
- `registeredAddress`, `city`, `state`, `pincode`
- `officialEmail`, `officialPhone`, `websiteUrl`
- `authorizedSignatory` & `designation`
- `serviceCategories` (array)

Both **Property Data Format (CSV)** and **Company Details Format (CSV)** templates can be downloaded directly from the Admin Portal (`Listings` and `Agents` screens).

---

## 3. Initial Legal Drafts (Client Review & Approval)

Also live in CMS (`ContentPage` slugs `privacy-policy` and `terms-of-service`, editable via **Admin -> Articles & FAQs -> Legal & Policy Drafts**):

### Privacy Policy (Initial Draft)
- Collects account KYC (name, phone, email), Agent Company KYC (GST/PAN/CIN/MahaRERA/signatory), and Property Verification Documents (Property Tax Receipt, Electricity Bill, Survey/Property Card).
- Restricts sensitive uploaded property documents to authorized compliance/verification teams during the mandatory 7-day verification window; raw document URLs are not exposed on public listings without consent.
- Transmitted over HTTPS/TLS with encrypted cloud/object storage and full verification audit logs.

### Terms & Conditions (Initial Draft)
- Enforces submission of all **3 mandatory documents** (`Property Tax Receipt`, `Electricity Bill`, `Survey / Property Card`) prior to moderation submission.
- Enforces the mandatory **7-day verification period** covering both **Company-Owned Properties** and **External Source Properties**.
- Defines strict Land classifications (`Commercial`, `Residential`, `Agriculture` only) measured in `Sq.Ft`.
- Governs Agent Company Details accuracy and MahaRERA compliance.

---

## 4. Suggested Clarifications for Client Sign-Off

1. **7-Day Verification Rule**: Should moderators be blocked from approving a property **until** 7 full days have elapsed (a mandatory cooling hold), or is 7 days a **maximum SLA turnaround window** ("within this period") during which verification may complete as soon as all 3 documents check out?
2. **Accepted File Types & Size**: Currently PDF, JPG, PNG, WEBP, DOC, and DOCX up to 10 MB per document are accepted (`flutter_app` uploads scans/photos via camera/gallery and Web/Admin support PDF + Images). Confirm if Android mobile users also need a native PDF file picker alongside camera/gallery.
3. **Resubmission SLA**: If a single document is rejected during verification, does re-uploading reset a fresh 7-day review window or continue within the remaining original 7-day window?
4. **Public Visibility of Company Details & Documents**: Confirm that Agent Company Details (GST/RERA/Office/Signatory) may be shown publicly on the Agents Directory while raw Owner Property Tax Receipts/Electricity Bills remain Admin-only compliance records.
