export const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export const serverOrigin = apiBase.replace(/\/api\/?$/, '');

export function fileUrl(path) {
    if (!path) return '';
    if (/^https?:\/\//i.test(path)) return path;
    if (path.startsWith('/')) return `${serverOrigin}${path}`;
    return `${serverOrigin}/${path}`;
}


