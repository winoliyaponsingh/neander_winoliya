export const statuses = ['Pending review', 'Approved', 'Draft', 'Changes requested'] as const;

export type Status = (typeof statuses)[number];
export type Decision = Extract<Status, 'Approved' | 'Changes requested'>;
export type FeedbackCategory = 'Question' | 'Suggestion' | 'Required change';

export interface Comment {
  author: string;
  date: string;
  text: string;
  decision?: Decision;
  category?: FeedbackCategory;
}

interface Preview {
  title: string;
  rows: ReadonlyArray<readonly [string, string]>;
  action: string;
}

export interface Release {
  id: string;
  title: string;
  owner: string;
  area: string;
  description: string;
  context: string;
  priority: 'High' | 'Medium' | 'Low';
  status: Status;
  reviewDate: string;
  preview: Preview;
  comments: Comment[];
}

export const releases: Release[] = [
  {
    id: 'RD-101',
    title: 'Scheduled report delivery',
    owner: 'Mara Voss',
    area: 'Reporting',
    description: 'Send saved reports to teammates on a weekly schedule.',
    context: 'Workspace admins can pick a report, add workspace members as recipients, and choose a weekly send time. The review covers the schedule form and how it communicates the time zone before a schedule is saved.',
    priority: 'High',
    status: 'Pending review',
    reviewDate: '2027-01-12',
    preview: {
      title: 'New report schedule',
      rows: [['Report', 'Weekly activity'], ['Recipient list', 'Operations team'], ['Send time', 'Monday, 9:00 AM (UTC)']],
      action: 'Save schedule',
    },
    comments: [
      { author: 'Ellis Reed', date: '2027-01-07', text: 'Could we confirm how a schedule reads for recipients in different time zones?' },
      { author: 'Mara Voss', date: '2027-01-08', text: 'I added the time zone next to the send time in the draft.' },
    ],
  },
  {
    id: 'RD-102',
    title: 'Workspace invite links',
    owner: 'Jonah Park',
    area: 'Workspace',
    description: 'Let admins create invite links that expire automatically.',
    context: 'An admin can create a reusable member invite, choose its expiry, and revoke it from workspace settings. This review covers the new invite form and the default role.',
    priority: 'High',
    status: 'Changes requested',
    reviewDate: '2027-01-13',
    preview: {
      title: 'Create invite link',
      rows: [['Role', 'Member'], ['Expires in', '7 days'], ['Link usage', 'Multiple people']],
      action: 'Create link',
    },
    comments: [
      { author: 'Priya Hale', date: '2027-01-08', text: 'Please show which workspace the link belongs to before an admin copies it.' },
    ],
  },
  {
    id: 'RD-103',
    title: 'Billing activity export',
    owner: 'Priya Hale',
    area: 'Billing',
    description: 'Download a CSV of invoices and payments for a date range.',
    context: 'Export billing activity from workspace settings. The draft includes a date range and currency preference. Customers use this export for reconciliation, so the list of included records needs to be clear.',
    priority: 'Medium',
    status: 'Approved',
    reviewDate: '2027-01-14',
    preview: {
      title: 'Export billing activity',
      rows: [['Date range', 'Previous quarter'], ['Include', 'Invoices and payments'], ['Format', 'CSV']],
      action: 'Download CSV',
    },
    comments: [
      { author: 'Mara Voss', date: '2027-01-08', text: 'The sample file includes credits and invoice IDs. Good to ship.' },
    ],
  },
  {
    id: 'RD-104',
    title: 'Saved inbox filters',
    owner: 'Ellis Reed',
    area: 'Inbox',
    description: 'Keep frequently used inbox filters available between visits.',
    context: 'An inbox user can save their current combination of filters under a name. Saved views are personal. This draft covers saving a view from the inbox toolbar.',
    priority: 'Medium',
    status: 'Draft',
    reviewDate: '2027-01-15',
    preview: {
      title: 'Save inbox view',
      rows: [['View name', 'Open escalations'], ['Filters', 'Open · High priority'], ['Visibility', 'Only me']],
      action: 'Save view',
    },
    comments: [
      { author: 'Ellis Reed', date: '2027-01-08', text: 'I’m checking how we handle duplicate view names before review.' },
    ],
  },
  {
    id: 'RD-105',
    title: 'Incident digest settings',
    owner: 'Tess Lin',
    area: 'Notifications',
    description: 'Group incident notifications into a daily or weekly digest.',
    context: 'Team members can change how often they receive routine incident summaries. Urgent alerts still arrive immediately. The review covers the labels for notification frequency.',
    priority: 'High',
    status: 'Pending review',
    reviewDate: '2027-01-18',
    preview: {
      title: 'Incident notifications',
      rows: [['Digest frequency', 'Daily'], ['Send at', '4:00 PM (UTC)'], ['Urgent alerts', 'Send immediately']],
      action: 'Save preference',
    },
    comments: [
      { author: 'Jonah Park', date: '2027-01-09', text: 'The summary should say when the first digest will arrive.' },
    ],
  },
  {
    id: 'RD-106',
    title: 'Activity log date presets',
    owner: 'Noah Finch',
    area: 'Workspace',
    description: 'Add common date ranges to the workspace activity log.',
    context: 'Members can filter the log by the last 7, 30, or 90 days in addition to custom dates. The proposed change keeps the applied range visible above the results.',
    priority: 'Low',
    status: 'Approved',
    reviewDate: '2027-01-19',
    preview: {
      title: 'Filter activity log',
      rows: [['Date range', 'Last 30 days'], ['Event types', 'All events'], ['Members', 'All workspace members']],
      action: 'Apply filters',
    },
    comments: [
      { author: 'Tess Lin', date: '2027-01-09', text: 'The preset and custom-range labels now match the export screen.' },
    ],
  },
  {
    id: 'RD-107',
    title: 'Bulk assignment in inbox',
    owner: 'Ellis Reed',
    area: 'Inbox',
    description: 'Assign several selected conversations to one teammate.',
    context: 'Operators can select conversations and change their owner in one step. The review covers how to communicate the selection count and what happens to existing assignments.',
    priority: 'Medium',
    status: 'Changes requested',
    reviewDate: '2027-01-20',
    preview: {
      title: 'Assign conversations',
      rows: [['Selected', '8 conversations'], ['Assign to', 'Support queue'], ['Current assignments', 'Replace existing owners']],
      action: 'Apply assignment',
    },
    comments: [
      { author: 'Noah Finch', date: '2027-01-11', text: 'Show how many selected conversations already have an owner.' },
    ],
  },
  {
    id: 'RD-108',
    title: 'Report table column preferences',
    owner: 'Mara Voss',
    area: 'Reporting',
    description: 'Remember which columns a user shows in report tables.',
    context: 'Report readers can hide optional columns and restore the default set. This draft previews the preference summary for the activity report.',
    priority: 'Low',
    status: 'Draft',
    reviewDate: '2027-01-21',
    preview: {
      title: 'Activity report columns',
      rows: [['Date', 'Visible'], ['Team', 'Visible'], ['Source', 'Hidden']],
      action: 'Save columns',
    },
    comments: [
      { author: 'Priya Hale', date: '2027-01-11', text: 'Can we confirm whether preferences follow the report or apply to all tables?' },
    ],
  },
  {
    id: 'RD-109',
    title: 'Payment method reminder',
    owner: 'Priya Hale',
    area: 'Billing',
    description: 'Remind billing contacts before a saved card expires.',
    context: 'A workspace billing contact receives a reminder 30 days before the card on file expires. This review covers the message content and the destination for updating the card.',
    priority: 'Medium',
    status: 'Pending review',
    reviewDate: '2027-01-22',
    preview: {
      title: 'Payment method reminder',
      rows: [['Payment method', 'Card ending in 4242'], ['Expires', 'February 2027'], ['Send to', 'Workspace billing contact']],
      action: 'Update payment method',
    },
    comments: [
      { author: 'Jonah Park', date: '2027-01-11', text: 'Please check the message when a workspace has more than one billing contact.' },
    ],
  },
];
