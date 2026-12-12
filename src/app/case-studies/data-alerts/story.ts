// The venue and the session counts are invented. Neither is a customer story.
export const study = {
  path: '/case-studies/data-alerts',
  title: 'Did sessions really fall 37%?',
  subtitle: 'A SQL check for missing activity data',
  shareTitle: 'Activity alerts · A SQL case study',
  description: 'A venue report shows 37% fewer sessions. Change six readings and see when a SQL alert should go to operations and when it should go to the data team.',
  sample: 'Fictional venue data',
  intro: 'A venue manager sees a sharp drop at 22:00. Before changing staffing, I’d want to know whether all four zones sent their numbers.',
  decisions: {
    missing: {
      label: 'Missing',
      title: 'Check the feed first.',
      detail: 'West went silent at 21:00. The other three zones recorded one more session between them. We still don’t know the venue total.',
    },
    zero: {
      label: 'Zeroes',
      title: 'Check with operations.',
      detail: 'West reported zero six times. I’d check for a closure or a counting fault before moving staff.',
    },
    restored: {
      label: 'Late data',
      title: 'Clear the alert.',
      detail: 'Six late readings add 466 sessions. The drop is only 5%, below the 20% threshold. I’d still log the delay.',
    },
  },
} as const
