import Image from 'next/image';

export default function AclLink({ href }: { href: string }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-sm font-medium text-neutral-700 hover:border-accent hover:text-accent"
        >
            <Image src="/acl-anthology.svg" alt="" width={16} height={16} />
            <span>ACL Anthology PDF</span>
        </a>
    );
}
