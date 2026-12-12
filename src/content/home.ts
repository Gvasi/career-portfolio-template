// Home page content: the greeting, the code stories the terminal types, the
// business examples, illustrated notes and contact paths. Words
// only; the components own layout, timing and interaction.

// The text stays in place while the terminal cycles through short examples.
export const hero = {
  greetingPrefix: 'Hi, I’m ',
  valueLine: 'I’m a product analyst.',
  secondLine: 'I got my start in customer support.',
  note: 'When a customer gets stuck, I follow their steps through the product. I use data to find the point of friction and build a small test to fix it.',
} as const

// Short code stories for the portrait terminal. The longest story sets its height.
export const codeStories = [
  {
    title: 'Business',
    file: 'business.py',
    language: 'Python',
    lines: ['# Another Monday spreadsheet?', 'if report.is_repetitive():', '    automate(report)', '    keep(human_review)'],
  },
  {
    title: 'Data',
    file: 'signal.sql',
    language: 'SQL',
    lines: ['SELECT decision, owner, next_step', 'FROM dashboards_we_actually_use', 'WHERE meeting_got_shorter = true', 'LIMIT 3;'],
  },
  {
    title: 'AI',
    file: 'ai.py',
    language: 'Python',
    lines: ['# Before anyone sees the draft', 'draft = ai.summarise(report)', 'check_numbers(draft, report)', 'send_if_approved(draft)'],
  },
  {
    title: 'Product',
    file: 'product.py',
    language: 'Python',
    lines: ['# Where did they get stuck?', 'for step in signup.steps:', '    if step.exits > step.starts / 2:', '        watch_replay(step)'],
  },
  {
    title: 'Teams',
    file: 'translator.ts',
    language: 'TypeScript',
    lines: ['// “Can we add a button?”', 'const job = askWhy(request)', 'const test = prototype(job)', 'observe(user, test)'],
  },
] as const

export type Story = typeof codeStories[number]

// Fictional simulations. Preserve the correspondence between these descriptions
// and the sample inputs in the simulation models.
export const HOW_I_WORK = {
  support: {
    tab: 'AI triage',
    title: 'What gets fixed first?',
    body: 'AI flags 36 login tickets. SQL shows they came from four people. I’d start with refunds, where 12 people are waiting for their money.',
    steps: ['Inbox', 'AI tags', 'Customers'],
    descriptions: [
      'The support inbox has 48 tickets. This example uses simulated AI tags.',
      'Grouped by issue, 36 tickets concern logins and 12 concern delayed refunds.',
      'Counting customer IDs reveals 4 people with login issues and 12 waiting for refunds.',
    ],
  },
  floor: {
    tab: 'Shift planner',
    title: 'Can we cover the peak?',
    body: 'The planner spots two empty desks at 20:00. Demand drops at 21:00, so I’d ask if both agents can take their full break then.',
    steps: ['Gap', 'Add cover', 'Move breaks'],
    descriptions: [
      'At 20:00 two of seven agents are on break. Five desks are covered, two are empty.',
      'If both breaks must stay at 20:00, two relief agents are needed for one hour each.',
      'Demand falls to five desks at 21:00. When both breaks can move to that hour, all seven desks are covered at the peak with zero extra paid hours.',
    ],
  },
  feeds: {
    tab: 'Data alerts',
    title: 'Quiet site or late data?',
    body: 'I’d have the alert check for missing data first. One region stopped reporting. Across the other three, sessions rose by just one.',
    steps: ['Total', 'Check feeds', 'Compare'],
    descriptions: [
      'Reported sessions fall 37% from the first hour to the second.',
      'The West feed stopped at 21:00. Its next six readings are missing, not zero.',
      'The same three regions recorded 901 sessions in the first hour and 902 in the second, up 0.1%. Total activity is still unknown.',
    ],
  },
} as const

// Editable text for the four interactive notes.
export const NOTES = {
  title: 'Notes from my desk',
  learning: {
    title: 'A faster reply?',
    actions: ['Ask an agent', 'Trace the parcel', 'Try an alert'],
    // Each report has a heading, a short detail and two [label, value] rows.
    // Add 'flag' for a problem or 'focus' for the next action.
    reports: [
      { title: 'Support inbox', detail: '09:00', rows: [['Ticket #201', 'Refund'], ['Ticket #202', 'Delivery']] },
      { title: 'Ticket #202', detail: 'Open', rows: [['Topic', 'Late parcel', 'flag'], ['Next step', 'Track it', 'focus']] },
      { title: 'Parcel #418', detail: 'Delayed', rows: [['Due', 'Yesterday'], ['Last scan', 'Depot', 'flag']] },
      { title: 'Delivery alert', detail: 'Inbox', rows: [['Ticket #202', 'Updated'], ['Last scan', 'Depot', 'focus']] },
    ],
    captions: [
      'Would a daily report help me reply to customers sooner?',
      'I’d ask an agent to walk me through a late delivery.',
      'I notice they leave the inbox to look up the last parcel scan.',
      'I’d put the latest scan in the ticket and see if that saves a lookup.',
    ],
  },
  ai: {
    title: 'A duplicate bill',
    // Sample amounts in euros for the two invoices. Keep the captions in sync.
    amounts: [45, 45],
    captions: [
      'I’d ask AI how a file import could inflate my monthly bill.',
      'I copy the first invoice. The sample total jumps to €135.',
      'I see two bills for €45. Only one invoice number repeats.',
      'I keep one row per invoice number and check the total is €90.',
    ],
  },
  people: {
    title: 'A missed demo',
    event: 'Product demo',
    day: 'Friday',
    times: ['11:00', '12:00'],
    invitees: ['Customer', 'Host'],
    captions: [
      'Imagine I’m helping a customer who joined a demo an hour early.',
      'I’d ask the customer and the host where they saw the time.',
      'I find an old email. The host moved the calendar event to noon.',
      'I’d put both guests on one invite and update it in place.',
    ],
  },
  build: {
    title: 'A booking conflict',
    event: 'Video call',
    day: 'Monday',
    times: ['13:00', '14:00'],
    captions: [
      'How would I handle two visitors choosing the same time?',
      'I’d show each person the available times on their own clock.',
      'I’d check again before saving. The first slot just filled up.',
      'I’d offer the next hour and confirm it once the visitor agrees.',
    ],
  },
} as const

// The intent preselects a topic on the contact page. The visitor can still change it.
export const invitation = {
  title: 'Let’s talk.',
  intro: 'Pick a time for a video call, or send me a message about what you’re working on.',
  button: 'Book an intro call',
  links: [
    {
      intent: 'hiring',
      label: 'Tell me about a role',
      detail: 'I’m interested in product analytics, customer experience and automation.',
    },
    {
      intent: 'project',
      label: 'Work through a business problem',
      detail: 'Show me a task that takes too long or a decision you keep making without the right data.',
    },
    {
      intent: 'general',
      label: 'Just say hello',
      detail: 'Curious about something I’m building? Ask away.',
    },
  ],
} as const
