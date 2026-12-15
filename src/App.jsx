import { Component, useEffect, useMemo, useState } from 'react';
import { BrandHeader } from './components/common.jsx';
import Home from './pages/Home.jsx';
import ClassPage from './pages/ClassPage.jsx';
import Player from './pages/Player.jsx';
import { partInfo, readClasses } from './lib/workouts.js';

// Routes: #/  ·  #/class/<c>  ·  #/class/<c>/part/<p>
function useHash() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const onChange = () => setHash(location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash;
}

export default function App() {
  // { classes } once loaded; { picker: true, error } when the file must be picked by hand.
  const [state, setState] = useState(null);

  const start = (json) => {
    const classes = readClasses(json);
    setState(classes ? { classes } : { picker: true, error: 'The file has no classes by date.' });
  };

  useEffect(() => {
    let cancelled = false;
    fetch('workouts.json', { cache: 'no-cache' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => !cancelled && start(json))
      .catch((err) => {
        console.warn('Could not fetch workouts.json:', err);
        if (!cancelled) setState({ picker: true });
      });
    return () => { cancelled = true; };
  }, []);

  if (!state) return null;
  if (state.picker) {
    return <FilePicker error={state.error} onLoad={start}
      onError={(msg) => setState({ picker: true, error: msg })} />;
  }
  return <Router classes={state.classes} />;
}

// Shown when a page fails to render (e.g. an unexpected value in workouts.json).
function ErrorPage({ message }) {
  return (
    <div className="page">
      <a className="back" href="#/">← All classes</a>
      <p className="error">Error in workouts.json: {message}</p>
    </div>
  );
}

// Catches errors while rendering a page, so one bad class doesn't blank the
// whole app. Keyed by the route, so moving to another page clears the error.
class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    return this.state.error ? <ErrorPage message={this.state.error.message} /> : this.props.children;
  }
}

function Router({ classes }) {
  const hash = useHash();
  const [kind, c, sub, p] = hash.replace(/^#\/?/, '').split('/');
  // Only whole numbers are class/part indexes ("length" or "__proto__" are not).
  const isIndex = (x) => /^\d+$/.test(x ?? '');
  const cls = kind === 'class' && isIndex(c) ? classes[c] : null;

  // partInfo throws on bad times in workouts.json; show that as an error page.
  const view = useMemo(() => {
    try {
      const part = cls && sub === 'part' && isIndex(p) ? cls.parts[p] : null;
      const info = part && partInfo(part);
      if (info && !info.untimed) return { page: 'player', part, info };
      if (cls) {
        cls.parts.forEach(partInfo); // validate before rendering
        return { page: 'class' };
      }
      return { page: 'home' };
    } catch (err) {
      return { page: 'error', message: err.message };
    }
  }, [cls, sub, p]);

  return <ErrorBoundary key={hash}>{renderView()}</ErrorBoundary>;

  function renderView() {
    switch (view.page) {
      case 'player':
        // key: a fresh timer for each part
        return <Player key={`${c}/${p}`} cls={cls} classIndex={Number(c)} part={view.part} info={view.info} />;
      case 'class':
        return <ClassPage key={c} cls={cls} index={Number(c)} />;
      case 'error':
        return <ErrorPage message={view.message} />;
      default:
        return <Home classes={classes} />;
    }
  }
}

// When the page is opened straight from a file (file://), browsers block
// fetch(). In that case, let the user pick workouts.json by hand.
function FilePicker({ error, onLoad, onError }) {
  const onChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    file.text()
      .then((text) => onLoad(JSON.parse(text)))
      .catch((err) => onError(`Couldn't read that file: ${err.message}`));
  };
  return (
    <>
      <BrandHeader />
      <div className="page">
        <div className="notice">
          <p>The browser blocked loading <code>workouts.json</code> automatically
            (this happens when the page is opened straight from a file).</p>
          <p>Pick the file below, or run <code>npm run dev</code> in this folder
            and open <code>http://localhost:8765</code>.</p>
          {error && <p className="error">{error}</p>}
          <label>Choose workouts.json<input type="file" accept=".json,application/json" onChange={onChange} /></label>
        </div>
      </div>
    </>
  );
}
