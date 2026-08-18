export interface BusinessData {
    place_id: string;
    name: string;
    category?: string;
    address?: string;
    phone?: string;
    hours?: string[];
    photoUrls?: string[];
}
export interface GeneratedCopy {
    headline: string;
    about: string;
    services: string[];
    ctaText: string;
}
export interface SiteDraft {
    businessData: BusinessData;
    copy: GeneratedCopy;
    brandTokens: {
        primaryColor: string;
        fontFamily: string;
    };
}
export declare function renderTemplate(draft: SiteDraft): string;
