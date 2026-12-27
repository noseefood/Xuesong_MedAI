'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, Github, GraduationCap, Heart, Linkedin, Mail, MapPin } from 'lucide-react';
import type { SiteConfig } from '@/lib/config';
import { optimizedImage, withBasePath } from '@/lib/utils';

interface ProfileProps {
  author: SiteConfig['author'];
  social: SiteConfig['social'];
  features: SiteConfig['features'];
  researchInterests?: string[];
}

function OrcidIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="19" height="19" aria-hidden>
      <path fillRule="evenodd" d="M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24ZM6.5 8h1.7v10H6.5zM7.35 4a1.05 1.05 0 1 0 0 2.1 1.05 1.05 0 1 0 0-2.1ZM10.5 8h3.8c7.1 0 7.1 10 0 10h-3.8zm1.7 1.5v7h2c5 0 5-7 0-7z" />
    </svg>
  );
}

function LikeButton() {
  const key = 'jiale-website-user-liked';
  const [liked, setLiked] = useState(false);
  const [thanks, setThanks] = useState(false);

  useEffect(() => {
    try { setLiked(localStorage.getItem(key) === 'true'); } catch { /* session only */ }
  }, []);
  useEffect(() => {
    if (!thanks) return;
    const timeout = setTimeout(() => setThanks(false), 2000);
    return () => clearTimeout(timeout);
  }, [thanks]);

  function toggle() {
    setLiked(!liked);
    setThanks(!liked);
    try {
      if (liked) localStorage.removeItem(key);
      else localStorage.setItem(key, 'true');
    } catch { /* session only */ }
  }

  return (
    <button type="button" className="like-button" aria-pressed={liked} onClick={toggle}>
      <Heart size={16} fill={liked ? 'currentColor' : 'none'} aria-hidden />
      <span>{thanks ? 'Thanks!' : liked ? 'Liked' : 'Like'}</span>
    </button>
  );
}

export default function Profile({ author, social, features, researchInterests }: ProfileProps) {
  const [hovered, setHovered] = useState(false);
  const links = [
    { label: 'Google Scholar', href: social.google_scholar, Icon: GraduationCap },
    { label: 'ORCID', href: social.orcid, Icon: OrcidIcon },
    { label: 'GitHub', href: social.github, Icon: Github },
    { label: 'LinkedIn', href: social.linkedin, Icon: Linkedin },
  ];
  const interests = researchInterests?.length ? (
    <ul className="interest-list">
      {researchInterests.map(interest => <li key={interest}>{interest}</li>)}
    </ul>
  ) : null;
  const avatar = withBasePath(author.avatar);

  return (
    <div className="profile">
      <div className="profile-intro">
        <div className="portrait" onPointerEnter={e => setHovered(e.pointerType === 'mouse')} onPointerLeave={() => setHovered(false)}>
          {/* A static export needs its own srcset for locally generated widths. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={author.name} width={496} height={496} fetchPriority="high"
            src={avatar}
            srcSet={avatar.startsWith('/') && !avatar.startsWith('//') ? `${optimizedImage(author.avatar, 224)} 224w, ${optimizedImage(author.avatar, 496)} 496w` : undefined}
            sizes="(max-width: 639px) clamp(4.5rem, 21vw, 5.5rem), (max-width: 767px) 6.5rem, (max-width: 899px) 7rem, clamp(9rem, 14vw, 10.25rem)"
          />
          {hovered && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="absolute inset-0" alt="" width={424} height={424}
              src={optimizedImage('icons/xuesong_icon_US.png', 424)} />
          )}
        </div>

        <div className="identity">
          <h1 className="font-serif font-semibold tracking-tight text-primary">{author.name}</h1>
          <p className="font-medium text-accent">{author.title}</p>
          <p className="text-neutral-600">{author.institution}</p>
        </div>
      </div>
      <div className="contacts">
        {social.email && (
          <a className="contact" href={`mailto:${social.email}`}>
            <Mail size={16} aria-hidden />{social.email}
          </a>
        )}
        {(social.location || social.location_details?.length) && (
          <details className="location">
            <summary className="contact">
              <MapPin size={16} aria-hidden />{social.location || 'Work address'}<ChevronDown size={13} aria-hidden />
            </summary>
            <div className="mt-1 mb-2 pl-6 text-sm text-neutral-500">
              {social.location_details?.map(line => <p key={line}>{line}</p>)}
              {social.location_url && <a className="text-link" href={social.location_url} target="_blank" rel="noopener noreferrer">Open map ↗</a>}
            </div>
          </details>
        )}
      </div>
      <div className="social-links">
        {links.map(({ label, href, Icon }) => href && (
          <a key={label} href={href} title={label} aria-label={label}
            target="_blank" rel="noopener noreferrer" className="icon-link">
            <Icon size={19} aria-hidden />
          </a>
        ))}
        {features.enable_likes && <LikeButton />}
      </div>
      {interests && (
        <>
          <div className="interests-desktop">
            <h2 className="eyebrow text-neutral-500">Research interests</h2>
            {interests}
          </div>
          <details className="interests-mobile">
            <summary className="contact">Research interests <ChevronDown size={14} aria-hidden /></summary>
            {interests}
          </details>
        </>
      )}
    </div>
  );
}
