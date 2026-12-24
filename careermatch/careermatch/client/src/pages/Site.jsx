import { Link } from 'react-router-dom';
import Tilt from '../components/Tilt';

function Frame({ children }) {
  const loggedIn = Boolean(localStorage.getItem('token'));
  return (
    <div className="site">
      <div className="topbar">
        <Link to="/" className="brand"><span className="logo" />CareerMatch</Link>
        <div className="links">
          <Link to="/about">About</Link>
          {loggedIn ? <Link to="/app" className="cta">Open app</Link> : <><Link to="/login">Log in</Link><Link to="/register" className="cta">Sign up</Link></>}
        </div>
      </div>
      {children}
      <footer>CareerMatch · A student project built with React, Node.js and MongoDB · <Link to="/about">Privacy</Link></footer>
    </div>
  );
}

const FEATURES = [
  ['Resume matching', 'Upload your resume and see which roles suit your skills.'],
  ['Skills to learn', 'For each role, see what you have and what is missing.'],
  ['Job search links', 'Open searches for a role and city on LinkedIn, Indeed or Google.'],
  ['Application board', 'Drag jobs from Applied to Interview and Offer.'],
  ['Dashboard', 'See your totals, interview rate and follow-ups.'],
  ['Saved resumes', 'Keep the resume you sent with each application.'],
];

export function Home() {
  return (
    <Frame>
      <section className="banner">
        <div>
          <h1>Find the roles that match your resume</h1>
          <p>CareerMatch reads your skills, suggests roles and keeps track of every application.</p>
          <Link to="/register" className="cta big">Get started</Link>
        </div>
        <div className="scene" aria-hidden="true">
          <div className="cube">
            {['Resume', 'Skills', 'Match', 'Apply', 'Interview', 'Offer'].map((t) => <div key={t}>{t}</div>)}
          </div>
        </div>
      </section>
      <section className="block">
        <h2>How it works</h2>
        <div className="steps">
          {['Upload your resume', 'Pick a suggested role', 'Apply on the job site and track it'].map((t, i) => (
            <div className="card" key={t}><span className="avatar">{i + 1}</span><h3>{t}</h3></div>
          ))}
        </div>
      </section>
      <section className="block">
        <h2>Features</h2>
        <div className="steps">
          {FEATURES.map(([title, text]) => <Tilt className="card" key={title}><h3>{title}</h3><p className="muted">{text}</p></Tilt>)}
        </div>
      </section>
    </Frame>
  );
}

export function About() {
  return (
    <Frame>
      <section className="block narrow">
        <div className="card">
          <h2>About CareerMatch</h2>
          <p>CareerMatch helps students and job seekers see which roles fit their skills and keep their applications in one place.</p>
          <p>Suggestions come from matching skill words in your resume against a fixed list of roles. They are a guide, not a promise of a job. CareerMatch does not apply to companies for you.</p>
        </div>
        <div className="card">
          <h2>Privacy</h2>
          <p>Passwords are stored only as hashes.</p>
          <p>A resume uploaded for job matching is not saved. The skills found in it are saved to your account.</p>
          <p>Searching for openings sends the role and city to Adzuna, not your resume.</p>
          <p>A resume attached to an application is saved in the database. Deleting that application deletes it.</p>
          <p>If you use the optional AI check, your resume text and the job description are sent to Google's Gemini.</p>
        </div>
      </section>
    </Frame>
  );
}
