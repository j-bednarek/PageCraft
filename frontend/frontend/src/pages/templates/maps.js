const GENERIC_MAP_URL = /^https?:\/\/(www\.)?(maps\.google\.[a-z.]+|google\.[a-z.]+\/maps)\/?$/i;

export function mapsLink(mapUrl, address) {
    const custom = (mapUrl ?? '').trim();
    if (custom && !GENERIC_MAP_URL.test(custom)) {
        return custom;
    }
    const query = (address ?? '').trim();
    return query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : '';
}
