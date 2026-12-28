export type Locale = 'en' | 'am' | 'sid';
export type CaseKind = 'service_request' | 'complaint';
export type CaseStatus =
  | 'submitted'
  | 'under_review'
  | 'awaiting_information'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'closed'
  | 'rejected';

export type ServiceDomain = 'water' | 'sewerage';

export type Category = {
  code: string;
  kind: CaseKind;
  domain?: ServiceDomain;
  defaultTaskKind?: 'survey' | 'plumbing';
  name: Record<Locale, string>;
  description: Record<Locale, string>;
  icon: string;
  active?: boolean;
};

export type Property = {
  id: string;
  label: string;
  address: string;
  branchCode: string;
  customerNumber?: string;
};

export type TimelineItem = {
  id: string;
  status: CaseStatus;
  title: string;
  note: string;
  at: string;
  visibility: 'citizen' | 'staff';
  type?: string;
};

export function informationRequestNote(timeline: TimelineItem[]): string | undefined {
  const citizen = timeline.filter((entry) => entry.visibility === 'citizen');
  for (let index = citizen.length - 1; index >= 0; index -= 1) {
    const entry = citizen[index];
    const isRequest =
      entry.status === 'awaiting_information' &&
      (entry.type === 'status' ||
        (!entry.type && entry.title.replaceAll('_', ' ') === 'awaiting information'));
    if (!isRequest) continue;
    const laterProgress = [...citizen.slice(index + 1)]
      .reverse()
      .find((later) => later.type === 'progress' || later.title === 'progress');
    return laterProgress?.note || entry.note;
  }
  return undefined;
}

export type WaterCase = {
  id: string;
  reference: string;
  kind: CaseKind;
  categoryCode: string;
  propertyId: string;
  propertyLabel: string;
  branchCode: string;
  description: string;
  status: CaseStatus;
  submittedAt: string;
  acceptedAt?: string;
  resolvedAt?: string;
  assignedTo?: string;
  relatedRequestReference?: string;
  attachments?: { id: string; fileName: string; contentType?: string; sizeBytes?: number }[];
  overdue: boolean;
  version: number;
  timeline: TimelineItem[];
};

export type Notification = {
  id: string;
  title: string;
  body: string;
  reference?: string;
  createdAt: string;
  read: boolean;
};

export type Escalation = {
  id: string;
  caseReference: string;
  reason: string;
  state: 'pending_review' | 'under_review' | 'referred' | 'resolved';
  submittedAt: string;
  reviewer?: string;
};

export type DemoState = {
  properties: Property[];
  cases: WaterCase[];
  notifications: Notification[];
  escalations: Escalation[];
};

export const branches = [
  { code: 'DO', name: 'Dato Odahe' },
  { code: 'HA', name: 'Hawela Tula' },
  { code: 'AD', name: 'Addis Ketema' },
  { code: 'ME', name: 'Menaharia' },
  { code: 'TA', name: 'Tabor' },
  { code: 'MI', name: 'Misrak' },
];

export const categories: Category[] = [
  {
    code: 'new_connection', kind: 'service_request', domain: 'water', defaultTaskKind: 'survey', icon: 'home',
    name: { en: 'New water connection', am: 'አዲስ የውሃ ግንኙነት', sid: 'Haaro dancha xaado' },
    description: { en: 'Connect a new home or property.', am: 'አዲስ ቤት ወይም ንብረት ያገናኙ።', sid: 'Haaro mine woy uurrinsha xaadisi.' },
  },
  {
    code: 'meter_inspection', kind: 'service_request', domain: 'water', defaultTaskKind: 'survey', icon: 'gauge',
    name: { en: 'Meter inspection', am: 'የቆጣሪ ምርመራ', sid: 'Meetire qorowo' },
    description: { en: 'Request a check for meter faults.', am: 'የቆጣሪ ችግኝ እንዲመረመር ይጠይቁ።', sid: 'Meetire xibbi qoratama gaafadhu.' },
  },
  {
    code: 'meter_replacement', kind: 'service_request', domain: 'water', defaultTaskKind: 'plumbing', icon: 'refresh',
    name: { en: 'Meter replacement', am: 'የቆጣሪ መቀየር', sid: 'Meetire soorro' },
    description: { en: 'Replace a damaged or old meter.', am: 'የተበላሸ ወይም ያረጀ ቆጣሪ ይቀይሩ።', sid: 'Meetire hooggino soorri.' },
  },
  {
    code: 'reconnection', kind: 'service_request', domain: 'water', defaultTaskKind: 'plumbing', icon: 'drop',
    name: { en: 'Water reconnection', am: 'የውሃ ዳግም ግንኙነት', sid: 'Dancha galagalte xaado' },
    description: { en: 'Restore service to a connected property.', am: 'የተቋረጠ አገልግሎት መልሰው ያገናኙ።', sid: 'Tiniqantino owaante galagalte xaadisi.' },
  },
  {
    code: 'new_sewerage_connection', kind: 'service_request', domain: 'sewerage', defaultTaskKind: 'survey', icon: 'pipe',
    name: { en: 'New sewerage connection', am: 'አዲስ የፍሳሽ ግንኙነት', sid: 'Haaro finca xaado' },
    description: { en: 'Connect a property to the sewerage network.', am: 'ንብረትን ከፍሳሽ መስመር ጋር ያገናኙ።', sid: 'Uurrinsha finca sare xaadisi.' },
  },
  {
    code: 'sewerage_blockage', kind: 'service_request', domain: 'sewerage', defaultTaskKind: 'plumbing', icon: 'alert',
    name: { en: 'Sewerage blockage / overflow', am: 'የፍሳሽ መዘጋት ወይም መፍሰስ', sid: 'Finca cufama woy bu\'a' },
    description: { en: 'Report a blocked or overflowing sewerage line.', am: 'የተዘጋ ወይም የሚፈስ የፍሳሽ መስመር ያሳውቁ።', sid: 'Cufamino woy bu\'antino finca riporte assi.' },
  },
  {
    code: 'sewerage_line_inspection', kind: 'service_request', domain: 'sewerage', defaultTaskKind: 'survey', icon: 'search',
    name: { en: 'Sewerage line inspection', am: 'የፍሳሽ መስመር ምርመራ', sid: 'Finca sare qorowo' },
    description: { en: 'Request an inspection of a sewerage line.', am: 'የፍሳሽ መስመር እንዲመረመር ይጠይቁ።', sid: 'Finca sare qoratama gaafadhu.' },
  },
  {
    code: 'service_delay', kind: 'complaint', domain: 'water', icon: 'clock',
    name: { en: 'Service delay', am: 'የአገልግሎት መዘግየት', sid: 'Owaante seerama' },
    description: { en: 'Report a request taking too long.', am: 'የዘገየ ጥያቄ ሪፖርት ያድርጉ።', sid: 'Seerantino owaante riporte assi.' },
  },
  {
    code: 'unusual_meter_reading', kind: 'complaint', domain: 'water', icon: 'gauge',
    name: { en: 'Unusual meter reading', am: 'ያልተለመደ የቆጣሪ ንባብ', sid: 'Mithe meetire nabbawa' },
    description: { en: 'Question a meter reading.', am: 'የቆጣሪ ንባብን ያስመርምሩ።', sid: 'Meetire nabbawa worooga gaafadhu.' },
  },
  {
    code: 'payment_discrepancy', kind: 'complaint', domain: 'water', icon: 'receipt',
    name: { en: 'Payment discrepancy', am: 'የክፍያ ልዩነት', sid: 'Baasi badooshshe' },
    description: { en: 'Report a receipt or payment mismatch.', am: 'የደረሰኝ ወይም የክፍያ ልዩነት ያሳውቁ።', sid: 'Risiite woy baasi badooshshe riporte assi.' },
  },
  {
    code: 'other_complaint', kind: 'complaint', domain: 'water', icon: 'message',
    name: { en: 'Other complaint', am: 'ሌላ ቅሬታ', sid: 'Wole daafo' },
    description: { en: 'Tell us about another service issue.', am: 'ስለ ሌላ የአገልግሎት ችግኝ ይንገሩን።', sid: 'Wole owaante daafira ane noo yite.' },
  },
];

const timeline = (status: CaseStatus, at: string, note: string, id: string = crypto.randomUUID()): TimelineItem => ({
  id, status, title: status.replaceAll('_', ' '), note, at, visibility: 'citizen', type: 'status',
});

export const initialState: DemoState = {
  properties: [
    { id: 'prop-home', label: 'Primary home', address: 'Dato Odahe, Tabor sub-city', branchCode: 'DO', customerNumber: 'DO-10482' },
    { id: 'prop-shop', label: 'Family shop', address: 'Piazza Road, Dato Odahe', branchCode: 'DO', customerNumber: 'DO-22109' },
  ],
  cases: [
    {
      id: 'case-1', reference: 'HWS-2026-0248', kind: 'service_request', categoryCode: 'new_connection',
      propertyId: 'prop-shop', propertyLabel: 'Family shop', branchCode: 'DO',
      description: 'New connection for the renovated family shop.', status: 'in_progress',
      submittedAt: '2026-11-14T08:10:00Z', acceptedAt: '2026-11-14T10:15:00Z', assignedTo: 'Dawit Tadesse', overdue: false, version: 4,
      timeline: [
        timeline('submitted', '2026-11-14T08:10:00Z', 'Application received.', 'tl-1'),
        timeline('under_review', '2026-11-14T10:15:00Z', 'Documents reviewed.', 'tl-2'),
        timeline('assigned', '2026-11-15T09:00:00Z', 'Assigned to the technical team.', 'tl-3'),
        timeline('in_progress', '2026-11-17T06:30:00Z', 'Site work is in progress.', 'tl-4'),
      ],
    },
    {
      id: 'case-2', reference: 'CMP-DO-0032', kind: 'complaint', categoryCode: 'service_delay',
      propertyId: 'prop-home', propertyLabel: 'Primary home', branchCode: 'DO',
      description: 'The meter inspection has not received an update.', status: 'under_review',
      submittedAt: '2026-10-31T07:20:00Z', acceptedAt: '2026-10-31T09:00:00Z', relatedRequestReference: 'HWS-2026-0213', overdue: true, version: 2,
      timeline: [
        timeline('submitted', '2026-10-31T07:20:00Z', 'Complaint received.', 'tl-5'),
        timeline('under_review', '2026-10-31T09:00:00Z', 'Branch review started.', 'tl-6'),
      ],
    },
    {
      id: 'case-4', reference: 'HWS-2026-0097', kind: 'service_request', categoryCode: 'meter_inspection',
      propertyId: 'prop-home', propertyLabel: 'Primary home', branchCode: 'DO',
      description: 'Inspect the meter after an unusual reading.', status: 'awaiting_information',
      submittedAt: '2026-11-20T08:00:00Z', acceptedAt: '2026-11-20T10:00:00Z', overdue: false, version: 3,
      timeline: [
        timeline('submitted', '2026-11-20T08:00:00Z', 'Application received.', 'tl-10'),
        timeline('under_review', '2026-11-20T10:00:00Z', 'Review started.', 'tl-11'),
        timeline('awaiting_information', '2026-11-21T09:10:00Z', 'Please upload a clear photo of the meter face and serial number.', 'tl-12'),
      ],
    },
    {
      id: 'case-3', reference: 'HWS-2026-0195', kind: 'service_request', categoryCode: 'meter_replacement',
      propertyId: 'prop-home', propertyLabel: 'Primary home', branchCode: 'DO',
      description: 'Replace damaged meter cover.', status: 'closed',
      submittedAt: '2026-09-18T08:00:00Z', acceptedAt: '2026-09-18T10:00:00Z', resolvedAt: '2026-09-22T13:30:00Z', assignedTo: 'Meron Abebe', overdue: false, version: 6,
      timeline: [
        timeline('submitted', '2026-09-18T08:00:00Z', 'Request received.', 'tl-7'),
        timeline('resolved', '2026-09-22T13:30:00Z', 'Meter replacement verified.', 'tl-8'),
        timeline('closed', '2026-09-22T14:00:00Z', 'Request closed.', 'tl-9'),
      ],
    },
  ],
  notifications: [
    { id: 'note-1', title: 'Site work started', body: 'Work has started for HWS-2026-0248.', reference: 'HWS-2026-0248', createdAt: '2026-11-17T06:30:00Z', read: false },
    { id: 'note-2', title: 'Follow-up under review', body: 'Your escalation was sent to the Branch Manager.', reference: 'CMP-DO-0032', createdAt: '2026-11-18T07:45:00Z', read: true },
  ],
  escalations: [
    { id: 'ESC-DO-0007', caseReference: 'CMP-DO-0032', reason: 'Unresolved service interruption', state: 'under_review', submittedAt: '2026-11-18T07:45:00Z', reviewer: 'Bekele Assefa' },
  ],
};

export const allowedTransitions: Record<CaseStatus, CaseStatus[]> = {
  submitted: ['under_review', 'rejected'],
  under_review: ['awaiting_information', 'assigned', 'in_progress', 'resolved', 'rejected'],
  awaiting_information: ['under_review', 'assigned'],
  assigned: ['awaiting_information', 'in_progress'],
  in_progress: ['awaiting_information', 'resolved'],
  resolved: ['closed'],
  closed: [],
  rejected: [],
};

export function transitionCase(item: WaterCase, next: CaseStatus, note: string, now = new Date().toISOString()): WaterCase {
  if (!allowedTransitions[item.status].includes(next)) throw new Error(`Cannot move ${item.status} to ${next}`);
  if ((next === 'closed' || next === 'rejected') && note.trim().length < 8) throw new Error('A citizen-visible explanation is required');
  if (next === 'awaiting_information' && note.trim().length < 12) throw new Error('Explain what information is needed from the citizen');
  return {
    ...item,
    status: next,
    version: item.version + 1,
    acceptedAt: next === 'under_review' && !item.acceptedAt ? now : item.acceptedAt,
    resolvedAt: next === 'resolved' ? now : item.resolvedAt,
    timeline: [...item.timeline, timeline(next, now, note)],
  };
}

export function createCase(state: DemoState, input: Pick<WaterCase, 'kind' | 'categoryCode' | 'propertyId' | 'description'> & { relatedRequestReference?: string }): DemoState {
  const property = state.properties.find((item) => item.id === input.propertyId);
  const category = categories.find((item) => item.code === input.categoryCode && item.kind === input.kind);
  if (!property || !category || input.description.trim().length < 12) throw new Error('Invalid case submission');
  const serial = state.cases.length + 249;
  const reference = input.kind === 'complaint' ? `CMP-${property.branchCode}-${String(serial).padStart(4, '0')}` : `HWS-2026-${String(serial).padStart(4, '0')}`;
  const now = new Date().toISOString();
  const item: WaterCase = {
    id: crypto.randomUUID(), reference, kind: input.kind, categoryCode: input.categoryCode,
    propertyId: property.id, propertyLabel: property.label, branchCode: property.branchCode,
    description: input.description.trim(), status: 'submitted', submittedAt: now, overdue: false, version: 1,
    relatedRequestReference: input.relatedRequestReference,
    timeline: [timeline('submitted', now, 'Application received.')],
  };
  return {
    ...state,
    cases: [item, ...state.cases],
    notifications: [{ id: crypto.randomUUID(), title: 'Submission received', body: `${reference} was submitted successfully.`, reference, createdAt: now, read: false }, ...state.notifications],
  };
}

export function addEscalation(state: DemoState, reference: string, reason: string): DemoState {
  const item = state.cases.find((entry) => entry.reference === reference);
  if (!item || ['closed', 'rejected'].includes(item.status)) throw new Error('This case is not eligible for follow-up');
  if (state.escalations.some((entry) => entry.caseReference === reference && entry.state !== 'resolved')) throw new Error('An open follow-up already exists');
  const next: Escalation = { id: `ESC-${item.branchCode}-${String(state.escalations.length + 8).padStart(4, '0')}`, caseReference: reference, reason, state: 'pending_review', submittedAt: new Date().toISOString() };
  return { ...state, escalations: [next, ...state.escalations] };
}

export function csvForCases(cases: WaterCase[]): string {
  const safe = (value: string | number | boolean | undefined) => {
    let text = String(value ?? '');
    if (/^[=+\-@]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  };
  const rows = cases.map((item) => [item.reference, item.kind, item.categoryCode, item.branchCode, item.submittedAt, item.acceptedAt, item.status, item.overdue, item.resolvedAt].map(safe).join(','));
  return `\uFEFF${['Reference', 'Kind', 'Category', 'Branch', 'Submitted (UTC)', 'Accepted (UTC)', 'Status', 'Overdue', 'Resolved (UTC)'].map(safe).join(',')}\n${rows.join('\n')}\n`;
}

const STORAGE_KEY = 'hawassa-water-demo-v1';

export function loadDemoState(): DemoState {
  if (typeof localStorage === 'undefined') return structuredClone(initialState);
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return structuredClone(initialState);
  try { return JSON.parse(saved) as DemoState; } catch { return structuredClone(initialState); }
}

export function saveDemoState(state: DemoState): void {
  if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetDemoState(): DemoState {
  const state = structuredClone(initialState);
  saveDemoState(state);
  return state;
}
