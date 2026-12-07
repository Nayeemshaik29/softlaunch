import { AnimatePresence, motion } from 'framer-motion'
import { useReducer } from 'react'
import chat from '../../docs/screenshots/app/chat.jpg'
import discover from '../../docs/screenshots/app/discover.jpg'
import filters from '../../docs/screenshots/app/filters.jpg'
import { initial, isMatch, reduce, trace } from './match.js'

const REPO = 'https://github.com/Nayeemshaik29/softlaunch'

const SERVICES = [
  ['api-gateway', 'Checks the token and forwards who you are'],
  ['user-service', 'Accounts, profiles, photos, Plus and Hearts'],
  ['match-service', 'Swipes, matches, blocks and daily limits'],
  ['discovery-service', 'The nearby feed'],
  ['chat-service', 'Messages that fade, and call signalling'],
  ['notification-service', 'In-app notifications from events'],
  ['verification-service', 'Identity checks'],
  ['safety-service', 'Reports, blocks and screenshot events'],
  ['ai-service', 'Openers, profile tips and scam screening'],
  ['config-server', 'Settings for every service'],
  ['registry-service', 'Lets services find each other'],
]

function Person({ id, name, other, state, dispatch }) {
  const choice = state[id]
  return (
    <div className="person">
      <h3>{name}</h3>
      <p>{choice ? `Swiped: ${choice === 'like' ? 'liked' : 'passed on'} ${other}` : `Looking at ${other}'s profile`}</p>
      <div className="swipes">
        {[['pass', 'Pass'], ['like', 'Like']].map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={key}
            aria-label={`${name}: ${label} ${other}`}
            aria-pressed={choice === key}
            disabled={Boolean(choice) && choice !== key}
            onClick={() => dispatch({ type: 'swipe', who: id, choice: key })}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="inbox">
        <AnimatePresence>
          {state.delivered && (
            <motion.p initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              You and {other} matched
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function Stage() {
  const [state, dispatch] = useReducer(reduce, initial)
  const matched = isMatch(state)
  const lines = trace(state)
  const started = Boolean(state.priya || state.arjun)

  return (
    <section aria-labelledby="try">
      <h2 id="try">Swipe for both of them</h2>
      <div className="stage">
        <AnimatePresence>
          {matched && (
            <motion.div
              className="burst"
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.2, rotate: -40 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
            />
          )}
        </AnimatePresence>
        <Person id="priya" name="Priya" other="Arjun" state={state} dispatch={dispatch} />
        <p className="verdict" role="status">{matched ? 'It’s a match' : ''}</p>
        <Person id="arjun" name="Arjun" other="Priya" state={state} dispatch={dispatch} />
      </div>

      <div className="controls">
        <label>
          <input type="checkbox" checked={state.blocked} disabled={started} onChange={() => dispatch({ type: 'block' })} />
          Arjun has blocked Priya
        </label>
        <label>
          <input type="checkbox" checked={state.notifierDown} onChange={() => dispatch({ type: 'notifier' })} />
          Notification service is down
        </label>
        <button type="button" disabled={!state.delivered || state.notifierDown} onClick={() => dispatch({ type: 'redeliver' })}>
          Deliver the event again
        </button>
        <button type="button" onClick={() => dispatch({ type: 'reset' })}>Start over</button>
      </div>

      <h3 id="trace">What the services do</h3>
      {lines.length === 0 && <p className="muted">Choose Like or Pass for either person.</p>}
      <ol className="trace" aria-labelledby="trace">
        {lines.map((line) => (
          <motion.li key={line.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
            <code>{line.service}</code>
            <span>{line.text}</span>
          </motion.li>
        ))}
      </ol>
      <p className="muted small">A model that runs in your browser. Priya and Arjun are made up, and nothing is sent to a server.</p>
    </section>
  )
}

export default function App() {
  return (
    <>
      <main>
        <header>
          <h1>SoftLaunch</h1>
          <p>Dating that doesn’t waste your evening. Here is what happens between two likes and a match.</p>
          <a href={REPO}>See the repository</a>
        </header>

        <Stage />

        <section aria-labelledby="app">
          <h2 id="app">The app</h2>
          <div className="shots">
            <figure>
              <img src={discover} alt="Discover screen with a veiled profile photo, shared interests and swipe buttons" loading="lazy" />
              <figcaption>Discover people nearby</figcaption>
            </figure>
            <figure>
              <img src={chat} alt="Chat screen with a free calling day timer and a message box" loading="lazy" />
              <figcaption>Chat, then call when you both agree</figcaption>
            </figure>
            <figure>
              <img src={filters} alt="Filters screen for who to show, age range and distance" loading="lazy" />
              <figcaption>Choose who you see</figcaption>
            </figure>
          </div>
        </section>

        <section aria-labelledby="services">
          <h2 id="services">Eleven services</h2>
          <p>Java 25 and Spring Boot, with Kafka, PostgreSQL, MongoDB and Redis. The web app is Next.js, wrapped for Android and iOS.</p>
          <dl>
            {SERVICES.map(([name, job]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{job}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
      <footer>
        <p>
          Built by Shaik Nayeem Basha, Associate Software Engineer.{' '}
          <a href="https://github.com/Nayeemshaik29">GitHub</a>{' '}
          <a href="https://www.linkedin.com/in/nayeem-shaik29/">LinkedIn</a>
        </p>
        <p className="small">© 2026 Shaik Nayeem Basha. All rights reserved. See the repository’s licence.</p>
      </footer>
    </>
  )
}
