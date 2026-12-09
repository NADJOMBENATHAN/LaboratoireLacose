import { useState } from 'react';

/** Image avec repli élégant si l'URL ne se charge pas. */
export default function SafeImage({ src, alt = '', className = '', fallbackIcon = 'fa-flask', ...rest }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br from-brand-900 to-brand-600 text-white/25 ${className}`}
      >
        <i className={`fa-solid ${fallbackIcon} text-6xl`} aria-hidden="true" />
      </div>
    );
  }

  return <img src={src} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} {...rest} />;
}
