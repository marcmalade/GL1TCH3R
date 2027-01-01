const HLS_MIME = 'application/vnd.apple.mpegurl';

export function isHlsManifest(file) {
  return Boolean(file && /\.(?:m3u8?|m3u)$/i.test(file.name || ''));
}

function isExternalUri(uri) {
  return /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(uri);
}

function withoutQuery(uri) {
  return uri.split(/[?#]/, 1)[0];
}

function normalizePath(value) {
  const parts = [];
  for (const part of value.replace(/\\/g, '/').split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') parts.pop();
    else parts.push(part);
  }
  return parts.join('/');
}

function dirname(path) {
  const slash = path.lastIndexOf('/');
  return slash < 0 ? '' : path.slice(0, slash);
}

function basename(path) {
  const slash = path.lastIndexOf('/');
  return slash < 0 ? path : path.slice(slash + 1);
}

function filePath(file) {
  return normalizePath(file.webkitRelativePath || file.name || '');
}

function createFileIndex(files) {
  const exact = new Map();
  const names = new Map();
  for (const file of files) {
    const path = filePath(file);
    exact.set(path.toLowerCase(), file);
    const name = basename(path).toLowerCase();
    if (!names.has(name)) names.set(name, file);
    else names.set(name, null);
  }
  return { exact, names };
}

function findLocalFile(index, manifestPath, uri) {
  let resource = withoutQuery(uri);
  try { resource = decodeURIComponent(resource); } catch { /* keep a malformed escape literal */ }
  resource = resource.replace(/\\/g, '/');
  const clean = normalizePath(resource);
  const relative = resource.startsWith('/')
    ? clean
    : normalizePath(`${dirname(manifestPath)}/${resource}`);
  return index.exact.get(relative.toLowerCase())
    || index.exact.get(clean.toLowerCase())
    || index.names.get(basename(clean).toLowerCase())
    || null;
}

async function rewriteUriAttributes(line, resolveUri) {
  const matcher = /URI=(['"])(.*?)\1/g;
  const matches = [...line.matchAll(matcher)];
  if (!matches.length) return line;
  let output = '';
  let cursor = 0;
  for (const match of matches) {
    const start = match.index;
    const end = start + match[0].length;
    const rewritten = await resolveUri(match[2]);
    output += line.slice(cursor, start) + `URI=${match[1]}${rewritten}${match[1]}`;
    cursor = end;
  }
  return output + line.slice(cursor);
}

export async function createLocalHlsBundle(filesLike) {
  const files = Array.from(filesLike || []);
  const manifest = files.find(isHlsManifest);
  if (!manifest) throw new Error('Aucune playlist .m3u8 sélectionnée.');

  const index = createFileIndex(files);
  const urls = new Set();
  const mediaUrls = new Map();
  const manifestUrls = new Map();
  const building = new Set();

  const objectUrlFor = (file) => {
    if (!mediaUrls.has(file)) {
      const url = URL.createObjectURL(file);
      mediaUrls.set(file, url);
      urls.add(url);
    }
    return mediaUrls.get(file);
  };

  const buildManifest = async (file) => {
    if (manifestUrls.has(file)) return manifestUrls.get(file);
    if (building.has(file)) throw new Error('La playlist HLS contient une référence circulaire.');
    building.add(file);
    const path = filePath(file);

    const resolveUri = async (uri) => {
      if (!uri || isExternalUri(uri)) return uri;
      const local = findLocalFile(index, path, uri);
      if (!local) {
        throw new Error(`Segment HLS introuvable : ${withoutQuery(uri)}. Sélectionnez le .m3u8 et tous ses segments ensemble.`);
      }
      return isHlsManifest(local) ? buildManifest(local) : objectUrlFor(local);
    };

    const lines = (await file.text()).split(/\r?\n/);
    const rewritten = [];
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) rewritten.push(line);
      else if (trimmed.startsWith('#')) rewritten.push(await rewriteUriAttributes(line, resolveUri));
      else {
        const start = line.indexOf(trimmed);
        rewritten.push(`${line.slice(0, start)}${await resolveUri(trimmed)}`);
      }
    }

    const url = URL.createObjectURL(new Blob([rewritten.join('\n')], { type: HLS_MIME }));
    manifestUrls.set(file, url);
    urls.add(url);
    building.delete(file);
    return url;
  };

  try {
    const url = await buildManifest(manifest);
    return {
      url,
      name: manifest.name,
      revoke() {
        for (const entry of urls) URL.revokeObjectURL(entry);
        urls.clear();
      }
    };
  } catch (error) {
    for (const entry of urls) URL.revokeObjectURL(entry);
    throw error;
  }
}
