import React from 'react';

export default function PrivateRoute({ isAuthenticated, children, fallback = null }) {
  return isAuthenticated ? children : fallback;
}
