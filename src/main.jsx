import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import Contributions from "./Contributions.jsx";
import "./retro.css";

const contributionRoutes = { '/opensource': 'authored', '/opensource/other': 'other', '/opensource/issues': 'issues' };
let path = window.location.pathname.replace(/\/$/, '');
// Preserve previously shared section links while moving each category to its own page.
if (path === '/opensource/reviews' || (path === '/opensource' && ['#reviews', '#issues'].includes(window.location.hash))) {
  path = window.location.hash === '#issues' ? '/opensource/issues' : '/opensource';
  window.history.replaceState(null, '', path + window.location.search);
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {contributionRoutes[path] ? <Contributions page={contributionRoutes[path]} /> : <App />}
  </React.StrictMode>,
);
