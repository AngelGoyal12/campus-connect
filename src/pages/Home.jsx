
import { useState, useEffect } from 'react';
import { getEvents, getMyRsvps, rsvpEvent, cancelRsvp } from '../api';
import { useAuth } from '../AuthContext';
import EventCard from '../components/EventCard';
import StatCard from '../components/StatCard';

const categories = ['All', 'Tech', 'Cultural', 'Sports'];

export default function Home() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [myIds, setMyIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  async function loadData() {
    try {
      const eventList = await getEvents();
      setEvents(eventList);

      if (user) {
        const mine = await getMyRsvps();
        setMyIds(mine.map((e) => e.id));
      } else {
        setMyIds([]);
      }

      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function toggleRegister(id) {
    try {
      if (myIds.includes(id)) {
        await cancelRsvp(id);
      } else {
        await rsvpEvent(id);
      }
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  }

  const filtered = events.filter(
    (e) =>
      e.title.toLowerCase().includes(search.toLowerCase()) &&
      (category === 'All' || e.category === category)
  );

  if (loading) {
    return (
      <main className="container">
        <p>Loading events...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="container">
        <p role="alert" className="error">
          Could not load events: {error}
        </p>
      </main>
    );
  }

  return (
    <main className="container">
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">YOUR CAMPUS. YOUR COMMUNITY.</span>
          <h1>Discover what's happening on campus.</h1>
          <p>
            Find exciting events, connect with students, explore new
            interests and make your college experience memorable.
          </p>
          <a href="#events" className="hero-button">
            Explore Events <span>→</span>
          </a>
        </div>
        <div className="hero-decoration">
          <div className="hero-circle">
            <span>🎓</span>
          </div>
          <div className="floating-note">Learn · Connect · Grow</div>
        </div>
      </section>

      <section className="stats">
        <StatCard label="Total Events" value={events.length} />
        <StatCard label="Showing" value={filtered.length} />
        <StatCard label="My RSVPs" value={myIds.length} />
      </section>

      <section className="events-section" id="events">
        <div className="section-heading">
          <div>
            <span className="eyebrow">CAMPUS ACTIVITIES</span>
            <h2>Explore Events</h2>
            <p className="muted">
              Find something interesting and be part of the experience.
            </p>
          </div>
        </div>

        <section className="controls">
          <input
            type="text"
            placeholder="Search for an event..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search events"
          />

          <div className="category-list">
            {categories.map((c) => (
              <button
                key={c}
                className={c === category ? 'chip active' : 'chip'}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </section>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <span>📅</span>
            <h3>No events found</h3>
            <p>Try another search or select a different category.</p>
          </div>
        ) : (
          <section className="grid">
            {filtered.map((e) => (
              <EventCard
                key={e.id}
                event={e}
                isRegistered={myIds.includes(e.id)}
                onToggle={user ? toggleRegister : null}
              />
            ))}
          </section>
        )}
      </section>

      <footer className="site-footer">
        <strong>CampusConnect</strong>
        <span>Bringing your campus community together.</span>
      </footer>
    </main>
  );
}
