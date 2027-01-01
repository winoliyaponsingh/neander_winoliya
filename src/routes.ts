export function parseRoute(hash: string) {
  const queryIndex = hash.indexOf('?');
  const path = queryIndex === -1 ? hash : hash.slice(0, queryIndex);
  const params = new URLSearchParams(queryIndex === -1 ? '' : hash.slice(queryIndex + 1));
  const match = /^#\/releases\/([^/]+)$/.exec(path);
  let releaseId: string | null = null;
  if (match) {
    try {
      releaseId = decodeURIComponent(match[1]);
    } catch {
      // Malformed links use the existing unavailable-release screen.
    }
  }
  return {
    isOverview: path === '' || path === '#/',
    releaseId,
    splitView: Boolean(releaseId) && params.get('view') === 'split',
  };
}

export function releaseHref(releaseId: string, splitView = false) {
  return `#/releases/${encodeURIComponent(releaseId)}${splitView ? '?view=split' : ''}`;
}
