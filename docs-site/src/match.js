// A browser-only model of what happens between two swipes and the notifications.
export const initial = { priya: null, arjun: null, blocked: false, notifierDown: false, delivered: false, redeliveries: 0 }

export const isMatch = (s) => s.priya === 'like' && s.arjun === 'like' && !s.blocked

// Once the notification service is up and there is a match, the waiting event is consumed and stays consumed.
const settle = (s) => (isMatch(s) && !s.notifierDown && !s.delivered ? { ...s, delivered: true } : s)

export function reduce(s, action) {
  switch (action.type) {
    case 'swipe': // a swipe is final: one per (swiper, target)
      return s[action.who] ? s : settle({ ...s, [action.who]: action.choice })
    case 'block':
      return s.priya || s.arjun ? s : { ...s, blocked: !s.blocked }
    case 'notifier':
      return settle({ ...s, notifierDown: !s.notifierDown })
    case 'redeliver':
      return s.delivered && !s.notifierDown ? { ...s, redeliveries: s.redeliveries + 1 } : s
    case 'reset':
      return initial
    default:
      return s
  }
}

export const notificationCount = (s) => (s.delivered ? 2 : 0)

export function trace(s) {
  const lines = []
  const add = (service, text) => lines.push({ id: `${lines.length}-${service}`, service, text })
  for (const [who, name] of [['priya', 'Priya'], ['arjun', 'Arjun']]) {
    if (s[who]) add('match-service', `Saves ${name}'s ${s[who] === 'like' ? 'like' : 'pass'}. A person can swipe on someone only once.`)
  }
  if (s.priya === 'like' && s.arjun === 'like') {
    if (s.blocked) {
      add('match-service', 'The pair is blocked, so no match is created. It looks like "no match yet" and gives no reason.')
    } else {
      add('match-service', 'Both liked. Saves one match as a sorted pair, so the reverse pair cannot become a second match.')
      add('Kafka', 'After the database commit, match.created is published.')
      if (s.delivered) add('notification-service', 'Saves a notification for each person.')
      else add('notification-service', 'Is down. The match already exists and the event waits in Kafka.')
    }
  }
  for (let i = 0; i < s.redeliveries; i += 1) {
    add('notification-service', 'The same event arrives again. Its id was already saved for both people, so nothing is added.')
  }
  return lines
}
