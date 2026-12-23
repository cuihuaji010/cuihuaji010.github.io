'use client';

import { Fragment } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import { CardPageConfig } from '@/types/page';

const markdownComponents = {
    p: ({ children }: React.ComponentProps<'p'>) => <p className="mb-3 last:mb-0">{children}</p>,
    ul: ({ children }: React.ComponentProps<'ul'>) => <ul className="list-disc list-inside mb-3 space-y-1">{children}</ul>,
    ol: ({ children }: React.ComponentProps<'ol'>) => <ol className="list-decimal list-inside mb-3 space-y-1">{children}</ol>,
    li: ({ children }: React.ComponentProps<'li'>) => <li className="mb-1">{children}</li>,
    a: ({ ...props }) => (
        <a
            {...props}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent font-medium transition-all duration-200 rounded hover:bg-accent/10 hover:shadow-sm"
        />
    ),
    blockquote: ({ children }: React.ComponentProps<'blockquote'>) => (
        <blockquote className="border-l-4 border-accent/50 pl-4 italic my-4 text-neutral-600 dark:text-neutral-500">
            {children}
        </blockquote>
    ),
    strong: ({ children }: React.ComponentProps<'strong'>) => <strong className="font-semibold text-primary">{children}</strong>,
    em: ({ children }: React.ComponentProps<'em'>) => <em className="italic">{children}</em>,
    code: ({ children }: React.ComponentProps<'code'>) => (
        <code className="px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-[0.95em]">{children}</code>
    ),
};

export default function CardPage({ config, embedded = false }: { config: CardPageConfig; embedded?: boolean }) {
    return (
        <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
        >
            <div className={embedded ? "mb-4" : "mb-8"}>
                {embedded
                    ? <h2 className="text-2xl font-serif font-bold text-primary">{config.title}</h2>
                    : <h1 className="text-4xl font-serif font-bold text-primary">{config.title}</h1>}
                {config.description && (
                    <div className={`${embedded ? "text-base" : "text-lg"} mt-2 text-neutral-600 dark:text-neutral-500 max-w-2xl leading-relaxed`}>
                        <ReactMarkdown components={markdownComponents}>
                            {config.description}
                        </ReactMarkdown>
                    </div>
                )}
            </div>

            <div className={`grid ${embedded ? "gap-4" : "gap-6"}`}>
                {config.items.map((item, index) => (
                    <Fragment key={item.title + (item.date || '')}>
                    {item.section && (
                        <h3 id={item.id} className="mt-3 scroll-mt-24 text-xl font-serif font-bold text-primary">{item.section}</h3>
                    )}
                    <motion.div
                        id={item.section ? undefined : item.id}
                        initial={false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.1 * index }}
                        className={`scroll-mt-24 bg-white dark:bg-neutral-900 ${embedded ? "p-4" : "p-6"} rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-800`}
                    >
                        <div className="flex items-center gap-3">
                            {item.image && (
                                item.image_source
                                    ? <a href={item.image_source} target="_blank" rel="noreferrer" className="shrink-0">
                                        <Image src={item.image} alt="Logo source (kuaishou.com)" width={40} height={40} className="h-10 w-10 object-contain" />
                                      </a>
                                    : <Image src={item.image} alt="" width={40} height={40} className="h-10 w-10 shrink-0 object-contain" />
                            )}
                            <div className="grid min-w-0 flex-1 items-start gap-x-3 gap-y-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                                <div className="min-w-0">
                                    <h3 className={`${embedded ? "text-base" : "text-xl"} font-semibold text-primary`}>
                                        {item.link
                                            ? <a href={item.link} target="_blank" rel="noreferrer" className="hover:underline">{item.title}</a>
                                            : item.title}
                                        {item.level && <span className="font-medium text-neutral-600">{' · '}{item.level}</span>}
                                        {item.role && <span className="text-sm font-normal text-neutral-600">{' · '}{item.role}</span>}
                                    </h3>
                                    {item.subtitle && (
                                        <p className="mt-1 text-sm text-neutral-600">{item.subtitle}</p>
                                    )}
                                </div>
                                {item.date && (
                                    <span className="w-fit rounded bg-neutral-100 px-2 py-1 text-sm font-medium whitespace-nowrap text-neutral-600">
                                        {item.date}
                                    </span>
                                )}
                            </div>
                        </div>
                        {item.content && (
                            <div className="mt-2 text-sm text-neutral-600 dark:text-neutral-500 leading-relaxed">
                                <ReactMarkdown components={markdownComponents}>
                                    {item.content}
                                </ReactMarkdown>
                            </div>
                        )}
                        {item.tags && (
                            <div className="flex flex-wrap gap-2 mt-4">
                                {item.tags.map(tag => (
                                    <span key={tag} className="text-xs text-neutral-500 bg-neutral-50 dark:bg-neutral-800/50 px-2 py-1 rounded border border-neutral-100 dark:border-neutral-800">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </motion.div>
                    </Fragment>
                ))}
            </div>
        </motion.div>
    );
}
