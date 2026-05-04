import { Router, useLocation } from "@solidjs/router";
import { FileRoutes } from "@solidjs/start/router";
import { Suspense, createSignal, onMount } from "solid-js";
import { isServer } from "solid-js/web";
import { MetaProvider, Title } from "@solidjs/meta";
import "./app.css";

const THEME_KEY = "ht:theme";
type Theme = "light" | "dark";

function ThemeToggle() {
  // Default to dark to match the server-rendered palette; onMount reconciles to whatever
  // the FOUC-prevention script already set on <html data-theme>. Avoids a hydration flip.
  const [theme, setTheme] = createSignal<Theme>("dark");

  onMount(() => {
    if (isServer) return;
    const attr = document.documentElement.getAttribute("data-theme") as Theme | null;
    if (attr === "light" || attr === "dark") {
      setTheme(attr);
    }
  });

  const toggle = () => {
    const next: Theme = theme() === "dark" ? "light" : "dark";
    setTheme(next);
    if (!isServer) {
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        /* private mode or quota exceeded — toggle still works this session */
      }
    }
  };

  return (
    <button
      type="button"
      class="theme-toggle"
      onClick={toggle}
      aria-label={`Switch to ${theme() === "dark" ? "light" : "dark"} theme`}
      title={`Switch to ${theme() === "dark" ? "light" : "dark"} theme`}
    >
      {/* Icon shows the destination theme, not the current one — the universal convention.
           Sun = "go to light", Moon = "go to dark". Both rendered as stroked SVG in the same
           slot; CSS swaps their visibility based on the theme attribute. */}
      <svg
        class="theme-toggle-icon theme-toggle-sun"
        viewBox="0 0 20 20"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="3.5" />
        <path d="M10 2v1.8M10 16.2V18M2 10h1.8M16.2 10H18M4.3 4.3l1.3 1.3M14.4 14.4l1.3 1.3M4.3 15.7l1.3-1.3M14.4 5.6l1.3-1.3" />
      </svg>
      <svg
        class="theme-toggle-icon theme-toggle-moon"
        viewBox="0 0 20 20"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M16.5 12.3a7 7 0 1 1-8.8-8.8 5.5 5.5 0 0 0 8.8 8.8z" />
      </svg>
    </button>
  );
}

function Nav() {
  const loc = useLocation();
  const isActive = (path: string) =>
    path === "/" ? loc.pathname === "/" : loc.pathname.startsWith(path);

  return (
    <nav class="nav">
      <div class="wordmark">Health Tracker</div>
      <div class="nav-links">
        <a class={`nav-link ${isActive("/") ? "is-active" : ""}`} href="/">
          dashboard
        </a>
        <a class={`nav-link ${isActive("/tests") ? "is-active" : ""}`} href="/tests">
          tests
        </a>
        <a class={`nav-link ${isActive("/upload") ? "is-active" : ""}`} href="/upload">
          upload
        </a>
        <ThemeToggle />
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <Router
      root={(props) => (
        <MetaProvider>
          <Title>Health Tracker</Title>
          <Nav />
          <main>
            <Suspense>{props.children}</Suspense>
          </main>
        </MetaProvider>
      )}
    >
      <FileRoutes />
    </Router>
  );
}
