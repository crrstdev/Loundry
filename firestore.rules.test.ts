import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');

test('firestore.rules enforces default-deny, verified admin email, non-PII QR get-only, and all 11 collections', () => {
  const rules = fs.readFileSync(rulesPath, 'utf8');

  assert.match(rules, /rules_version\s*=\s*'2'/);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /muhammadrizalramadhani017@gmail\.com/);

  const requiredCollections = [
    'admins',
    'couriers',
    'courier_registration_codes',
    'orders',
    'courier_assignments',
    'pickup_checklists',
    'pickup_checklist_items',
    'checklist_documents',
    'checklist_approvals',
    'checklist_verifications',
    'courier_audit_logs',
  ];

  for (const name of requiredCollections) {
    assert.ok(rules.includes(`match /${name}/`), `Missing rule block for ${name}`);
  }

  // Non-PII verification must deny list queries
  assert.match(rules, /match \/checklist_verifications\/\{documentCode\}[\s\S]*allow list:\s*if false;/);

  // Terminal state lock on pickup_checklists
  assert.match(rules, /existing\(\)\.status != 'PICKUP_CONFIRMED'/);

  // Registration codes strictly admin-only
  assert.match(rules, /match \/courier_registration_codes\/\{codeId\}[\s\S]*allow get:\s*if isAdmin\(\)/);

  // Audit logs immutable
  assert.match(rules, /match \/courier_audit_logs\/\{logId\}[\s\S]*allow update:\s*if false;[\s\S]*allow delete:\s*if false;/);
});

test('checklist_verifications schema excludes PII keys', () => {
  const blueprint = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'firebase-blueprint.json'), 'utf8'));
  const verificationProps = Object.keys(blueprint.entities.ChecklistVerification.properties);
  const forbiddenPii = ['email', 'phone', 'whatsapp', 'address', 'customerName', 'signatureDataUrl', 'idDocumentRef'];
  for (const pii of forbiddenPii) {
    assert.ok(!verificationProps.includes(pii), `PII key ${pii} must not exist in ChecklistVerification`);
  }
});
