const GENERIC_MAP_URL = /^https?:\/\/(www\.)?(maps\.google\.[a-z.]+|google\.[a-z.]+\/maps)\/?$/i;

export function getMapLink(mapUrl, address) {
    const customUrl = (mapUrl ?? '').trim();
    if (customUrl && !GENERIC_MAP_URL.test(customUrl)) {
        return customUrl;
    }
    const searchText = (address ?? '').trim();
    return searchText ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchText)}` : '';
}

export function getPhoneLink(phone = '') {
    return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

export function getInitials(name = '') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join('');
}
