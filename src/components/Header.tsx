import { ArrowUpRight, ShieldCheck } from 'lucide-react'
import { GITHUB_URL } from '../lib/config'
import { BrandMark } from './BrandMark'

function GithubGlyph() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .7a11.3 11.3 0 0 0-3.57 22.02c.57.1.78-.25.78-.55v-2.13c-3.16.69-3.83-1.34-3.83-1.34-.52-1.31-1.26-1.66-1.26-1.66-1.03-.7.08-.69.08-.69 1.14.08 1.74 1.17 1.74 1.17 1.01 1.73 2.66 1.23 3.31.94.1-.73.4-1.23.72-1.51-2.52-.29-5.17-1.26-5.17-5.6 0-1.24.44-2.25 1.17-3.04-.12-.29-.51-1.44.11-3 0 0 .95-.3 3.11 1.16a10.8 10.8 0 0 1 5.67 0c2.15-1.46 3.1-1.16 3.1-1.16.62 1.56.23 2.71.11 3 .73.79 1.17 1.8 1.17 3.04 0 4.35-2.66 5.3-5.19 5.59.41.35.77 1.05.77 2.12v3.15c0 .3.2.66.79.55A11.3 11.3 0 0 0 12 .7Z" />
    </svg>
  )
}

export function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="./">
        <BrandMark />
        <span className="brand-type">
          <span className="brand-name">GetQR</span>
          <span className="brand-alpha">Alpha</span>
        </span>
      </a>

      <div className="header-meta">
        <span className="local-badge">
          <ShieldCheck size={14} strokeWidth={2.2} />
          <span>100 % local</span>
        </span>
        <a
          className="github-link"
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="Voir le projet sur GitHub"
        >
          <GithubGlyph />
          <span>GitHub</span>
          <ArrowUpRight size={14} strokeWidth={2.1} />
        </a>
      </div>
    </header>
  )
}
