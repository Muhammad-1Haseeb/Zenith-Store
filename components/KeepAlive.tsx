import React from 'react';

// This component is currently unused but is being kept for potential future use
// related to preserving component state across route changes.
// It has been populated to prevent build errors from an empty .tsx file.
const KeepAlive: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // A wrapper fragment that doesn't alter the DOM
  return <>{children}</>;
};

export default KeepAlive;