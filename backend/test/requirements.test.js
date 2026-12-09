const test = require('node:test');
const assert = require('node:assert');
const {
  PROPERTY_PURPOSE,
  PROPERTY_CATEGORIES,
  LAND_CLASSIFICATIONS,
  PROPERTY_SOURCES,
  MANDATORY_VERIFICATION_PERIOD_DAYS,
  PROPERTY_DATA_FORMAT,
  COMPANY_DETAILS_FORMAT,
  DYNAMIC_FILTER_MATRIX,
} = require('../src/constants');
const { propertyCreateSchema } = require('../src/validators');
const Property = require('../src/models/Property');
const AgentProfile = require('../src/models/AgentProfile');
const Verification = require('../src/models/Verification');

test('Constants expose Buy/Rent/Land transaction types, 3 Land classifications, and 7-day SLA', () => {
  assert.deepStrictEqual(Object.values(PROPERTY_PURPOSE).sort(), ['BUY', 'LAND', 'RENT']);
  assert.strictEqual(PROPERTY_CATEGORIES.LAND, 'LAND');
  assert.deepStrictEqual(Object.values(LAND_CLASSIFICATIONS).sort(), ['AGRICULTURE', 'COMMERCIAL', 'RESIDENTIAL']);
  assert.deepStrictEqual(Object.values(PROPERTY_SOURCES).sort(), ['COMPANY_OWNED', 'EXTERNAL_SOURCE']);
  assert.strictEqual(MANDATORY_VERIFICATION_PERIOD_DAYS, 7);
});

test('Standardized formats & dynamic filter matrix match all 8 client requirements', () => {
  assert.strictEqual(PROPERTY_DATA_FORMAT.mandatoryVerificationPeriodDays, 7);
  const docSection = PROPERTY_DATA_FORMAT.sections.find((s) => s.id === 'mandatory_documents');
  assert.ok(docSection, 'Mandatory documents section must exist');
  const requiredDocKeys = docSection.fields.filter((f) => f.required).map((f) => f.key);
  assert.deepStrictEqual(requiredDocKeys, [
    'documents.propertyTaxReceipt.url',
    'documents.electricityBill.url',
    'documents.surveyPropertyCard.url',
  ]);

  assert.ok(COMPANY_DETAILS_FORMAT.fields.some((f) => f.key === 'companyName'));
  assert.ok(COMPANY_DETAILS_FORMAT.fields.some((f) => f.key === 'gstNumber'));
  assert.ok(COMPANY_DETAILS_FORMAT.fields.some((f) => f.key === 'authorizedSignatory'));

  assert.deepStrictEqual(DYNAMIC_FILTER_MATRIX.LAND.categories, ['COMMERCIAL', 'RESIDENTIAL', 'AGRICULTURE']);
  assert.strictEqual(DYNAMIC_FILTER_MATRIX.LAND.replaceBhkWithSqFt, true);
  assert.deepStrictEqual(DYNAMIC_FILTER_MATRIX.LAND.showBhkForCategories, []);
});

test('Property validator accepts LAND payload with restricted landCategory and 3 mandatory docs', () => {
  const validPayload = {
    title: 'Highway Commercial Land Parcel Hingna',
    purpose: 'BUY',
    transactionType: 'LAND',
    category: 'LAND',
    landCategory: 'COMMERCIAL',
    subtype: 'COMMERCIAL_PLOT',
    propertySource: 'COMPANY_OWNED',
    description: 'Prime road facing commercial plot near Hingna MIDC.',
    price: 15000000,
    areaSqFt: 12000,
    localityName: 'Wardha Road',
    address: 'Hingna Link Road, Nagpur',
    pincode: '440016',
    documents: {
      propertyTaxReceipt: { url: '/uploads/tax.pdf', docNumber: 'NMC-101' },
      electricityBill: { url: '/uploads/bill.pdf', consumerNumber: 'MSEDCL-202' },
      surveyPropertyCard: { url: '/uploads/survey.pdf', cardNumber: 'Khasra 48/2' },
    },
  };

  const parsed = propertyCreateSchema.parse(validPayload);
  assert.strictEqual(parsed.landCategory, 'COMMERCIAL');
  assert.strictEqual(parsed.propertySource, 'COMPANY_OWNED');

  assert.throws(() => {
    propertyCreateSchema.parse({
      ...validPayload,
      landCategory: 'INDUSTRIAL_ZONE',
    });
  }, 'Invalid landCategory outside Commercial/Residential/Agriculture must be rejected');
});

test('Mongoose schemas declare mandatory verification docs, 7-day SLA, and agent companyDetails', () => {
  assert.ok(Property.schema.path('propertySource'));
  assert.ok(Property.schema.path('landCategory'));
  assert.ok(Property.schema.path('verificationPeriodDays'));
  assert.ok(Property.schema.path('documents.propertyTaxReceipt'));
  assert.ok(Property.schema.path('documents.electricityBill'));
  assert.ok(Property.schema.path('documents.surveyPropertyCard'));

  assert.ok(Verification.schema.path('checklist.propertyTaxReceiptVerified'));
  assert.ok(Verification.schema.path('checklist.electricityBillVerified'));
  assert.ok(Verification.schema.path('checklist.surveyPropertyCardVerified'));
  assert.ok(Verification.schema.path('verificationPeriodDays'));

  assert.ok(AgentProfile.schema.path('companyDetails.companyName'));
  assert.ok(AgentProfile.schema.path('companyDetails.gstNumber'));
  assert.ok(AgentProfile.schema.path('companyDetails.authorizedSignatory'));
});
