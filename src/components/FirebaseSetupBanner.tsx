import { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';

export function FirebaseSetupBanner() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="setup-banner" role="alert">
      <div className="setup-banner-row">
        <AlertTriangle size={17} className="setup-banner-icon" />
        <div className="setup-banner-text">
          <strong>Firebase keys needed in </strong>
          <code>.env</code>
        </div>
        <button
          type="button"
          className="setup-toggle"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
        >
          <span>{expanded ? 'Hide' : 'Setup'}</span>
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>
      {expanded && (
        <ol className="setup-steps">
          <li>
            Copy <code>.env.example</code> to <code>.env</code> in the project root.
          </li>
          <li>
            Enable <strong>Email/Password</strong> in Firebase Console → Authentication.
          </li>
          <li>Paste your Web App keys into <code>.env</code> and restart Vite.</li>
        </ol>
      )}
    </div>
  );
}
