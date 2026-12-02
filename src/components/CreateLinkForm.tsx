import { useEffect, useRef, useState, type FormEvent } from "react";
import { ApiError, shortenUrl, type Link } from "../lib/api";
import { CheckIcon, CopyIcon, ExternalIcon, QrIcon } from "./Icons";
import { useCopy } from "../hooks/useCopy";
import { displayUrl } from "../lib/format";

const SAMPLES = [
  { label: "Amazon search", url: "https://www.amazon.in/s?k=wireless+headphones&rh=n%3A1388921031&ref=nb_sb_noss" },
  { label: "YouTube search", url: "https://www.youtube.com/results?search_query=javascript+tutorial+for+beginners+full+course" },
  { label: "GitHub file", url: "https://github.com/Anu7891/link-shortener/blob/main/README.md" },
];

interface Props {
  onCreated: (link: Link) => void;
  onShowQr: (link: Link) => void;
}

export function CreateLinkForm({ onCreated, onShowQr }: Props) {
  const [url, setUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; field?: "url" | "alias" } | null>(null);
  const [created, setCreated] = useState<Link | null>(null);
  const [copied, setCopied] = useState(false);
  const urlRef = useRef<HTMLInputElement>(null);
  const copy = useCopy();

  // Press "/" anywhere to jump to the URL field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(target.tagName)) {
        e.preventDefault();
        urlRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function submit(targetUrl: string, targetAlias: string) {
    setError(null);
    if (!targetUrl.trim()) {
      setError({ message: "Enter a URL to shorten.", field: "url" });
      urlRef.current?.focus();
      return;
    }
    setLoading(true);
    try {
      const link = await shortenUrl(targetUrl.trim(), targetAlias.trim());
      setCreated(link);
      setCopied(false);
      onCreated(link);
      setUrl("");
      setAlias("");
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError("Network error. Check your connection and try again.");
      setError({ message: e.message, field: e.field });
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    submit(url, alias);
  }

  async function copyCreated() {
    if (!created) return;
    await copy(created.shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const host = typeof window !== "undefined" ? window.location.host : "";

  return (
    <section className="panel create" aria-labelledby="create-title">
      <h1 id="create-title" className="create__title">
        Shorten a link
      </h1>
      <p className="create__lede">Paste a long URL, optionally choose your own ending, and share it anywhere.</p>

      <form onSubmit={onSubmit} noValidate className="create__form">
        <div className="field">
          <label htmlFor="url" className="field__label">
            Destination URL
          </label>
          <input
            ref={urlRef}
            id="url"
            className="input input--lg"
            type="url"
            inputMode="url"
            placeholder="https://example.com/a/very/long/link"
            autoComplete="off"
            spellCheck={false}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            aria-invalid={error?.field === "url"}
            aria-describedby={error?.field === "url" ? "form-error" : undefined}
          />
        </div>

        <div className="create__row">
          <div className="field field--grow">
            <label htmlFor="alias" className="field__label">
              Custom ending <span className="field__hint">optional</span>
            </label>
            <div className={`affix ${error?.field === "alias" ? "affix--invalid" : ""}`}>
              <span className="affix__prefix">{host}/</span>
              <input
                id="alias"
                className="affix__input"
                placeholder="my-portfolio"
                autoComplete="off"
                spellCheck={false}
                maxLength={32}
                value={alias}
                onChange={(e) => setAlias(e.target.value.replace(/\s+/g, "-"))}
                aria-invalid={error?.field === "alias"}
                aria-describedby={error?.field === "alias" ? "form-error" : undefined}
              />
            </div>
          </div>
          <button type="submit" className="btn btn--primary btn--lg" disabled={loading}>
            {loading ? <span className="spinner" aria-hidden="true" /> : null}
            {loading ? "Creating…" : "Create short link"}
          </button>
        </div>

        {error && (
          <p id="form-error" className="form-error" role="alert">
            {error.message}
          </p>
        )}
      </form>

      {created ? (
        <div className="created" key={created.code}>
          <div className="created__text">
            <a className="created__short" href={created.shortUrl} target="_blank" rel="noopener noreferrer">
              <span className="created__host">{displayUrl(created.shortUrl).slice(0, -created.code.length - 1)}</span>
              <span className="created__code">/{created.code}</span>
            </a>
            <span className="created__dest" title={created.url}>
              {displayUrl(created.url)}
            </span>
          </div>
          <div className="created__actions">
            <button type="button" className="btn btn--primary" onClick={copyCreated}>
              {copied ? <CheckIcon /> : <CopyIcon />}
              {copied ? "Copied" : "Copy"}
            </button>
            <button type="button" className="btn btn--secondary" onClick={() => onShowQr(created)}>
              <QrIcon /> QR code
            </button>
            <a className="icon-btn icon-btn--bordered" href={created.shortUrl} target="_blank" rel="noopener noreferrer" aria-label="Open short link" title="Open">
              <ExternalIcon />
            </a>
          </div>
        </div>
      ) : (
        <div className="samples">
          <span className="samples__label">Try it with</span>
          {SAMPLES.map((s) => (
            <button key={s.label} type="button" className="pill" disabled={loading} onClick={() => submit(s.url, "")}>
              {s.label}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
