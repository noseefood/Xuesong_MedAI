import { notFound } from 'next/navigation';
import { getPageConfig, getMarkdownContent, getBibtexContent } from '@/lib/content';
import { getConfig } from '@/lib/config';
import { parseBibTeX } from '@/lib/bibtexParser';
import PublicationsList from '@/components/publications/PublicationsList';
import TextPage from '@/components/pages/TextPage';
import CardPage from '@/components/pages/CardPage';
import BlogsGalleryPage from '@/components/pages/BlogsGalleryPage';
import StudyTopicsPage from '@/components/pages/StudyTopicsPage';
import { getBlogGalleryEntries } from '@/lib/blogGallery';
import { getStudyEntries } from '@/lib/studyIndex';
import {
    BasePageConfig,
    PublicationPageConfig,
    TextPageConfig,
    CardPageConfig,
    GalleryPageConfig,
    StudyPageConfig
} from '@/types/page';

import { Metadata } from 'next';

export function generateStaticParams() {
    const config = getConfig();
    return config.navigation
        .filter(nav => nav.type === 'page' && nav.target !== 'about') // 'about' is handled by root page
        .map(nav => ({
            slug: nav.target,
        }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const pageConfig = getPageConfig(slug) as BasePageConfig | null;

    if (!pageConfig) {
        return {};
    }

    return {
        title: pageConfig.title,
        description: pageConfig.description,
    };
}

export default async function DynamicPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const pageConfig = getPageConfig(slug) as BasePageConfig | null;

    if (!pageConfig) {
        notFound();
    }

    return (
        <div className="site-width page-space" data-page={pageConfig.type}>
            {pageConfig.type === 'publication' && (
                <PublicationPage config={pageConfig as PublicationPageConfig} />
            )}
            {pageConfig.type === 'text' && (
                <TextPageWrapper config={pageConfig as TextPageConfig} />
            )}
            {pageConfig.type === 'card' && (
                <CardPage config={pageConfig as CardPageConfig} />
            )}
            {pageConfig.type === 'gallery' && (
                <GalleryPage config={pageConfig as GalleryPageConfig} />
            )}
            {pageConfig.type === 'study' && (
                <StudyPage config={pageConfig as StudyPageConfig} />
            )}
        </div>
    );
}

function PublicationPage({ config }: { config: PublicationPageConfig }) {
    const bibtex = getBibtexContent(config.source);
    const publications = parseBibTeX(bibtex);
    return <PublicationsList config={config} publications={publications} />;
}

function TextPageWrapper({ config }: { config: TextPageConfig }) {
    const content = getMarkdownContent(config.source);
    return <TextPage config={config} content={content} />;
}

function GalleryPage({ config }: { config: GalleryPageConfig }) {
    const entries = getBlogGalleryEntries(config.directory);
    return <BlogsGalleryPage config={config} entries={entries} />;
}

function StudyPage({ config }: { config: StudyPageConfig }) {
    const entries = getStudyEntries(config.directory);
    return <StudyTopicsPage config={config} entries={entries} />;
}
