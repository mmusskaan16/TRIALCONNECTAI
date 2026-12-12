/**
 * Security Rules Verification Suite (Dirty Dozen Adversarial Payloads)
 * Intended for verification against Firebase Rules Emulator or static rules audit.
 */
export const dirtyDozenCases = [
  { name: 'Unauthenticated read on /users/userA', path: '/users/userA', op: 'get', auth: null, expected: 'PERMISSION_DENIED' },
  { name: 'Cross-user read on /users/userA as userB', path: '/users/userA', op: 'get', auth: { uid: 'userB' }, expected: 'PERMISSION_DENIED' },
  { name: 'Spoofed uid on create at /users/userA', path: '/users/userA', op: 'create', auth: { uid: 'userA' }, data: { uid: 'victim' }, expected: 'PERMISSION_DENIED' },
  { name: 'Shadow field role=admin on /users/userA', path: '/users/userA', op: 'create', auth: { uid: 'userA' }, data: { uid: 'userA', role: 'admin' }, expected: 'PERMISSION_DENIED' },
  { name: 'Forged timestamp on create', path: '/users/userA', op: 'create', auth: { uid: 'userA' }, data: { uid: 'userA', createdAt: '2020-01-01T00:00:00Z' }, expected: 'PERMISSION_DENIED' },
  { name: 'Mutating immutable uid on update', path: '/users/userA', op: 'update', auth: { uid: 'userA' }, data: { uid: 'userB' }, expected: 'PERMISSION_DENIED' },
  { name: 'Oversized biomarkerNotes (>300 chars)', path: '/users/userA', op: 'update', auth: { uid: 'userA' }, data: { biomarkerNotes: 'a'.repeat(301) }, expected: 'PERMISSION_DENIED' },
  { name: 'Invalid path ID with slash/traversal', path: '/users/userA$bad', op: 'get', auth: { uid: 'userA$bad' }, expected: 'PERMISSION_DENIED' },
  { name: 'Invalid nctId format in savedTrials', path: '/users/userA/savedTrials/BADID', op: 'create', auth: { uid: 'userA' }, data: { uid: 'userA', nctId: 'BADID' }, expected: 'PERMISSION_DENIED' },
  { name: 'Unbounded sources array (>12) in chatMessages', path: '/users/userA/chatMessages/msg1', op: 'create', auth: { uid: 'userA' }, data: { uid: 'userA', role: 'assistant', content: 'hi', sources: Array(13).fill({ title: 'x', uri: 'https://nih.gov' }) }, expected: 'PERMISSION_DENIED' },
  { name: 'Cross-user contactMessages read', path: '/contactMessages/c1', op: 'get', auth: { uid: 'userB' }, expected: 'PERMISSION_DENIED' },
  { name: 'Updating submitted contactMessages', path: '/contactMessages/c1', op: 'update', auth: { uid: 'userA' }, data: { message: 'tampered' }, expected: 'PERMISSION_DENIED' },
];
