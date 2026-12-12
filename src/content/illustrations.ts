// Fictional examples for the two project illustrations. The ticket series
// and failed login attempts share a daily count axis from 0 to 24.
export const supportWeek = [
  { day: 'Mon', tickets: 4, failures: 2 },
  { day: 'Tue', tickets: 7, failures: 3 },
  { day: 'Wed', tickets: 5, failures: 2 },
  { day: 'Thu', tickets: 8, failures: 16 },
  { day: 'Fri', tickets: 24, failures: 12 },
  { day: 'Sat', tickets: 14, failures: 6 },
  { day: 'Sun', tickets: 9, failures: 4 },
]

// Each position represents the same person across steps. A return means
// the person was active at least once in their second week.
export const signupGroups = [
  { label: 'Before', returns: [true, false, false, true, false] },
  { label: 'After', returns: [true, false, true, false, true] },
]

export const sampleModes: Readonly<Record<string, readonly { label: string; description: string }[]>> = {
  'research-dashboard': [
    { label: 'Tickets', description: 'In this sample week, new support tickets rise from 8 on Thursday to a peak of 24 on Friday.' },
    { label: 'Release', description: 'A sample login update lands on Thursday, one day before the ticket spike.' },
    { label: 'Logins', description: 'Failed logins peak on Thursday in the sample, a reason to check the tickets for sign-in problems.' },
  ],
  'retention-signals': [
    { label: 'Signups', description: 'Five sample customers signed up before an onboarding change and five signed up after it.' },
    { label: 'Week two', description: 'In week two, two of the five sample customers from the earlier group return, compared with three from the later group.' },
    { label: 'Check in', description: 'Envelopes suggest a check-in with the three earlier and two later customers who did not return in this example.' },
  ],
}
