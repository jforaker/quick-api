'use client';

import { useState, type SubmitEvent } from 'react';
import { MAX_PAYLOAD_BYTES, MAX_PAYLOAD_KIB } from '../lib/payload';

const example = JSON.stringify(
  { status: 'ok', items: [{ id: 1, name: 'Sample item' }] },
  null,
  2,
);

export default function EndpointForm() {
  const [payload, setPayload] = useState('');
  const [endpoint, setEndpoint] = useState('');
  const [error, setError] = useState('');
  const [copyMessage, setCopyMessage] = useState('');
  const [pending, setPending] = useState(false);

  function editPayload(value: string) {
    setPayload(value);
    setError('');
  }

  function reset() {
    editPayload('');
    setEndpoint('');
    setCopyMessage('');
  }

  async function createEndpoint(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setEndpoint('');
    setCopyMessage('');
    setError('');

    if (new TextEncoder().encode(payload).byteLength > MAX_PAYLOAD_BYTES) {
      setError(`JSON must be at most ${MAX_PAYLOAD_KIB} KiB.`);
      return;
    }

    try {
      JSON.parse(payload);
    } catch {
      setError('Enter valid JSON.');
      return;
    }

    setPending(true);
    try {
      const response = await fetch('/api/objects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
      });
      const result: unknown = await response.json();
      if (!result || typeof result !== 'object') {
        throw new Error('Invalid endpoint response.');
      }

      if (!response.ok) {
        const message =
          'error' in result && typeof result.error === 'string' && result.error;
        setError(message || 'Could not create the endpoint.');
        return;
      }

      if (!('id' in result) || typeof result.id !== 'string') {
        throw new Error('Invalid endpoint ID.');
      }

      const url = new URL('/api/objects', window.location.origin);
      url.searchParams.set('id', result.id);
      setEndpoint(url.href);
    } catch {
      setError('Could not create the endpoint. Try again.');
    } finally {
      setPending(false);
    }
  }

  async function copyEndpoint() {
    try {
      await navigator.clipboard.writeText(endpoint);
      setCopyMessage('URL copied.');
    } catch {
      setCopyMessage('Select the URL to copy it manually.');
    }
  }

  return (
    <div className="workspace">
      <form
        className="editor-panel"
        method="post"
        onSubmit={createEndpoint}
        onReset={reset}
      >
        <div className="panel-heading">
          <label htmlFor="payload">JSON response</label>
          <button
            className="text-button"
            type="button"
            disabled={pending}
            onClick={() => editPayload(example)}
          >
            Load example
          </button>
        </div>
        <textarea
          id="payload"
          name="payload"
          placeholder={example}
          spellCheck={false}
          autoCapitalize="off"
          readOnly={pending}
          value={payload}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? 'payload-hint payload-error' : 'payload-hint'
          }
          onChange={(event) => editPayload(event.target.value)}
        />
        {error && (
          <p className="error" id="payload-error" role="alert">
            {error}
          </p>
        )}
        <div className="editor-footer">
          <div className="actions">
            <button
              className="primary-button"
              type="submit"
              disabled={pending || !payload.trim()}
            >
              {pending ? 'Creating…' : 'Create endpoint'}
            </button>
            <button
              className="text-button"
              type="reset"
              disabled={pending || (!payload && !endpoint)}
            >
              Reset
            </button>
          </div>
          <small id="payload-hint">Up to {MAX_PAYLOAD_KIB} KiB</small>
        </div>
      </form>

      <section className="endpoint-panel" aria-labelledby="endpoint-heading">
        <h2 id="endpoint-heading">Endpoint URL</h2>
        <div className="endpoint-result" aria-live="polite">
          {endpoint ? (
            <>
              <a
                className="endpoint-url"
                href={endpoint}
                target="_blank"
                rel="noreferrer"
              >
                {endpoint}
              </a>
              <button
                className="copy-button"
                type="button"
                onClick={copyEndpoint}
              >
                Copy URL
              </button>
              {copyMessage && <p className="copy-message">{copyMessage}</p>}
            </>
          ) : (
            <p className="endpoint-placeholder">Your URL will appear here.</p>
          )}
        </div>
        <p className="public-note">
          Anyone with the URL can read the response. Use sample data only.
        </p>
      </section>
    </div>
  );
}
