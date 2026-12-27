import React from 'react';
import { Calculator } from 'lucide-react';

export const ProfitlyticsLogo = ({ size = 24, className = '', title = 'Profitlytics' }) => (
  <span
    className={className}
    role={title ? 'img' : undefined}
    aria-label={title || undefined}
    aria-hidden={title ? undefined : 'true'}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: `${size}px`,
      height: `${size}px`,
      color: '#f1f5f9',
      flexShrink: 0,
    }}
  >
    <Calculator size={size} strokeWidth={2} aria-hidden="true" />
  </span>
);
