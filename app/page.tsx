import EndpointForm from './endpoint-form';
import ThemeToggle from './theme-toggle';

export default function Home() {
  return (
    <div className="shell">
      <header className="site-header">
        <div className="brand">
          <span className="wordmark">Quick API</span>
          <span className="brand-dot" aria-hidden="true" />
          <a className="studio-link" href="https://smallcurrents.com/">
            by Small Currents
          </a>
        </div>
        <ThemeToggle />
      </header>
      <main>
        <div className="intro">
          <h1>
            Turn JSON into <span>an API.</span>
          </h1>
          <p>
            Paste a sample response and get a public URL to use in your
            frontend.
          </p>
        </div>
        <EndpointForm />
      </main>
    </div>
  );
}
