import { useEffect, useRef } from 'react';
import { Icon } from './ui';
import { Avatar } from './Avatar';

export function ProfileMenu() {
  const profile = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !profile.current?.contains(event.target)) profile.current?.removeAttribute('open');
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && profile.current?.open) {
        profile.current.removeAttribute('open');
        profile.current.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  return <details className="profile" ref={profile}>
    <summary aria-label="Your profile"><Avatar name="You" className="profile-avatar" /><span className="profile-summary"><strong>You</strong><span>Release reviewer</span></span><Icon name="chevron" /></summary>
    <section className="profile-popover" aria-label="Reviewer profile">
      <Avatar name="You" className="profile-avatar" />
      <div><h2>You</h2><p>Release reviewer</p></div>
      <p className="profile-workspace"><Icon name="layers" />Product workspace</p>
    </section>
  </details>;
}
