import { useEffect } from 'react';

/**
 * Sets the dashboard header title and subtitle when a dashboard route mounts.
 */
export function useDashboardPageHeader(title, description) {
  useEffect(() => {
    const titleEl = document.getElementById('page-title');
    const descEl = document.getElementById('page-desc');
    if (titleEl) titleEl.textContent = title;
    if (descEl) descEl.textContent = description;
  }, [title, description]);
}
