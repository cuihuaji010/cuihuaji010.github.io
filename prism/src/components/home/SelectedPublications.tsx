'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { Publication } from '@/types/publication';
import { useMessages } from '@/lib/i18n/useMessages';
import FormattedBibTeXText from '@/components/publications/FormattedBibTeXText';
import AclLink from '@/components/publications/AclLink';

interface SelectedPublicationsProps {
    publications: Publication[];
    title?: string;
    id: string;
}

export default function SelectedPublications({ publications, title, id }: SelectedPublicationsProps) {
    const messages = useMessages();
    const resolvedTitle = title || messages.home.selectedPublications;

    return (
        <motion.section
            id={id}
            className="scroll-mt-24"
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
        >
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="text-2xl font-serif font-bold text-primary">{resolvedTitle}</h2>
                <Link
                    href="/publications/"
                    prefetch={true}
                    className="text-accent hover:text-accent-dark text-sm font-medium transition-all duration-200 rounded hover:bg-accent/10 hover:shadow-sm"
                >
                    {messages.home.viewAll}
                </Link>
            </div>
            <div className="space-y-4">
                {publications.map((pub, index) => (
                    <motion.div
                        key={pub.id}
                        initial={false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.1 * index }}
                        className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 shadow-sm"
                    >
                        <h3 className="font-semibold text-primary mb-2 leading-tight">
                            {pub.url ? (
                                <a href={pub.url} target="_blank" rel="noreferrer" className="hover:underline">
                                    <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />
                                </a>
                            ) : <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />}
                        </h3>
                        <p className="text-sm text-neutral-600 dark:text-neutral-500 mb-1">
                            {pub.authors.map((author, idx) => (
                                <span key={idx}>
                                    <span className={`${author.isHighlighted ? 'font-semibold text-accent' : ''} ${author.isCoAuthor ? `underline underline-offset-4 ${author.isHighlighted ? 'decoration-accent' : 'decoration-neutral-400'}` : ''}`}>
                                        {author.name}
                                    </span>
                                    {author.isCoAuthor && <sup>*</sup>}
                                    {author.isCorresponding && (
                                        <sup className={`ml-0 ${author.isHighlighted ? 'text-accent' : 'text-neutral-600 dark:text-neutral-500'}`}>†</sup>
                                    )}
                                    {idx < pub.authors.length - 1 && ', '}
                                </span>
                            ))}
                        </p>
                        <p className="mb-2 w-fit rounded bg-amber-100 px-2 py-0.5 text-sm font-medium text-amber-900">
                            {pub.journal || pub.conference}
                        </p>
                        {pub.description && (
                            <p className="text-sm text-neutral-500 dark:text-neutral-500 line-clamp-2">
                                {pub.description}
                            </p>
                        )}
                        {pub.pdfUrl && <div className="mt-3"><AclLink href={pub.pdfUrl} /></div>}
                        {pub.preview && (
                            <a href={`/papers/${pub.preview}`} target="_blank" rel="noreferrer" className="mt-4 block overflow-hidden rounded-md border border-neutral-200 bg-white">
                                <Image src={`/papers/${pub.preview}`} alt="StoryLensBench" width={2074} height={800} className="h-auto w-full" />
                            </a>
                        )}
                    </motion.div>
                ))}
            </div>
        </motion.section>
    );
}
