export interface Alert {
    databaseId: string | number;
    displayPages?: string[];
    doNotDisplayPages?: string[];
    startDate?: string;
    endDate?: string;
    name?: string;
    heading?: string;
    message?: string;
    type?: string;
    darkMode?: boolean;
    disableDismiss?: boolean;
    iconPosition?: string;
    noIcon?: boolean;
    ctas?: Array<{
        ctaButtonText: string;
        ctaButtonUrl: string;
        ctaButtonType?: string;
    }>;
}

/**
 * Fetch the alerts to show on a page. Active status, date window and
 * page targeting are all resolved by WordPress (cx/v1/alerts), so alerts
 * go live/expire without a rebuild.
 */
export const fetchAlerts = async (pageId?: string | number): Promise<Alert[]> => {
    if (!pageId) {
        return [];
    }

    // Bucket to the minute so the CDN can cache while alerts stay fresh
    const ms = 60 * 1000;
    const cache = Math.round(Date.now() / ms) * ms;

    try {
        const res = await fetch(`/wp-json/cx/v1/alerts/${encodeURIComponent(pageId.toString())}?t=${cache}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
            },
        });
        if (!res.ok) {
            return [];
        }
        const { alerts } = await res.json();
        return Array.isArray(alerts) ? alerts : [];
    } catch {
        return [];
    }
};
