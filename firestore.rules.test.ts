/**
 * Security Rules Structural & Dirty-Dozen Payload Verification Spec
 * Maps all 12 adversarial payloads from security_spec.md against the hardened rule invariants.
 */

export interface SecurityPayloadTestCase {
  id: number;
  name: string;
  collection:
    | 'care_organizations'
    | 'approved_volunteers'
    | 'help_requests'
    | 'volunteer_applications'
    | 'admins';
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  actor: 'anonymous' | 'unverified_admin_email' | 'authenticated_non_admin' | 'verified_admin';
  docId: string;
  payload?: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
  enforcedByRule: string;
}

export const DIRTY_DOZEN_PAYLOAD_TESTS: SecurityPayloadTestCase[] = [
  {
    id: 1,
    name: 'Shadow field injection on help_requests create',
    collection: 'help_requests',
    operation: 'create',
    actor: 'anonymous',
    docId: 'req_shadow_1',
    payload: {
      fullName: 'Асқар Асылов',
      phone: '+77010000000',
      location: 'Қызылорда',
      helpType: 'food',
      comment: 'Көмек қажет',
      targetOrganizationId: '',
      targetOrganizationName: 'Әкімші',
      status: 'pending',
      isAdmin: true,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidHelpRequest(incoming()) -> keys().hasOnly(...)',
  },
  {
    id: 2,
    name: 'State shortcutting on help_requests create',
    collection: 'help_requests',
    operation: 'create',
    actor: 'anonymous',
    docId: 'req_state_2',
    payload: {
      fullName: 'Асқар Асылов',
      phone: '+77010000000',
      location: 'Қызылорда',
      helpType: 'food',
      comment: 'Көмек',
      targetOrganizationId: '',
      targetOrganizationName: 'Әкімші',
      status: 'completed',
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: "incoming().status == 'pending'",
  },
  {
    id: 3,
    name: 'Volunteer self-approval on volunteer_applications create',
    collection: 'volunteer_applications',
    operation: 'create',
    actor: 'anonymous',
    docId: 'vol_self_3',
    payload: {
      fullName: 'Ерікті Тест',
      phone: '+77020000000',
      cityDistrict: 'Қызылорда қаласы',
      helpTypes: ['food'],
      availability: 'Демалыс күндері',
      status: 'approved',
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: "incoming().status == 'pending'",
  },
  {
    id: 4,
    name: 'Direct non-admin create on approved_volunteers',
    collection: 'approved_volunteers',
    operation: 'create',
    actor: 'authenticated_non_admin',
    docId: 'vol_bypass_4',
    payload: {
      displayName: 'Ерікті Б.',
      cityDistrict: 'Қызылорда қаласы',
      lat: 44.8488,
      lng: 65.4823,
      helpTypes: ['food'],
      availability: 'Күн сайын',
      isSample: false,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'isAdmin()',
  },
  {
    id: 5,
    name: 'PII list scraping on help_requests by non-admin',
    collection: 'help_requests',
    operation: 'list',
    actor: 'authenticated_non_admin',
    docId: 'list_query',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'isAdmin() && resource.data.status is string',
  },
  {
    id: 6,
    name: 'PII get on volunteer_applications by non-admin',
    collection: 'volunteer_applications',
    operation: 'get',
    actor: 'authenticated_non_admin',
    docId: 'app_1',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidId(appId) && isAdmin()',
  },
  {
    id: 7,
    name: 'Unverified admin email spoofing attack',
    collection: 'care_organizations',
    operation: 'create',
    actor: 'unverified_admin_email',
    docId: 'org_spoof_7',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'request.auth.token.email_verified == true',
  },
  {
    id: 8,
    name: 'Path variable ID poisoning (>128 chars / invalid chars)',
    collection: 'help_requests',
    operation: 'create',
    actor: 'anonymous',
    docId: '../admin_overwrite$' + 'a'.repeat(130),
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: "isValidId(reqId) -> matches('^[a-zA-Z0-9_\\\\-]+$') && size() <= 128",
  },
  {
    id: 9,
    name: 'Forged client timestamp on help_requests create',
    collection: 'help_requests',
    operation: 'create',
    actor: 'anonymous',
    docId: 'req_time_9',
    payload: {
      createdAt: '2020-01-01T00:00:00Z',
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().createdAt == request.time',
  },
  {
    id: 10,
    name: 'Tampering with immutable createdAt during admin update',
    collection: 'care_organizations',
    operation: 'update',
    actor: 'verified_admin',
    docId: 'org_10',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().createdAt == existing().createdAt && affectedKeys().hasOnly(...)',
  },
  {
    id: 11,
    name: 'Oversized comment value poisoning (>500 chars)',
    collection: 'help_requests',
    operation: 'create',
    actor: 'anonymous',
    docId: 'req_overflow_11',
    payload: {
      comment: 'x'.repeat(501),
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'data.comment.size() <= 500',
  },
  {
    id: 12,
    name: 'Orphaned targetOrganizationId reference on help_requests create',
    collection: 'help_requests',
    operation: 'create',
    actor: 'anonymous',
    docId: 'req_orphan_12',
    payload: {
      targetOrganizationId: 'non_existent_org_999',
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'exists(/databases/$(database)/documents/care_organizations/$(incoming().targetOrganizationId))',
  },
];
