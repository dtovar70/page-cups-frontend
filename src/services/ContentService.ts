import type { AdminContent, AdminContentSection } from '@/@types/admin'
import type { ContentSection, SiteContent } from '@/@types/content'
import { apiClient } from '@/services/ApiClient'

const ADMIN_CONTENT = '/admin/content'

function sectionPath(section: ContentSection, suffix = ''): string {
    return `${ADMIN_CONTENT}/${encodeURIComponent(section)}${suffix}`
}

/** Editable site content: public read, admin read/replace/reset. */
export const ContentService = {
    /** Every section, stored values merged over the defaults by the API. */
    getContent: (signal?: AbortSignal) => apiClient.get<SiteContent>('/content', { signal }),

    getAdminContent: () => apiClient.get<AdminContent>(ADMIN_CONTENT),
    /** Uploads the file for preview. Its URL is published when the home section is saved. */
    uploadHeroImage: (file: File) => {
        const form = new FormData()
        form.append('file', file)
        return apiClient.post<{ url: string }>(`${ADMIN_CONTENT}/hero-image`, form)
    },
    /** Replaces the whole section; returns it as saved. */
    updateSection: <K extends ContentSection>(section: K, value: SiteContent[K]) =>
        apiClient.put<AdminContentSection<K>>(sectionPath(section), value),
    /** ADMIN only: drops the stored value so the built-in texts are shown again. */
    resetSection: <K extends ContentSection>(section: K) =>
        apiClient.post<AdminContentSection<K>>(sectionPath(section, '/reset')),
} as const
