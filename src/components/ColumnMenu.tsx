import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Icon } from './ui';

export interface ColumnMenuGroup {
  label: string;
  options: { label: string; selected: boolean; count?: number; onSelect: () => void }[];
}

export function ColumnMenu({ label, groups, active = false, align = 'start' }: {
  label: string;
  groups: ColumnMenuGroup[];
  active?: boolean;
  align?: 'start' | 'end';
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const focusLast = useRef(false);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const options = menu.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]');
    if (options?.length) options[focusLast.current ? options.length - 1 : 0].focus();
    const onOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    const onResize = () => setOpen(false);
    document.addEventListener('pointerdown', onOutsideClick);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('pointerdown', onOutsideClick);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === 'Tab') {
      close();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const options = Array.from(menu.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]') ?? []);
    const current = options.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1
      : (current + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
    options[next]?.focus();
  }

  return <div className="column-menu" ref={root}>
    <button type="button" className="column-trigger" data-active={active || undefined}
      ref={trigger} aria-label={`${label} options`} aria-haspopup="menu" aria-expanded={open}
      aria-controls={open ? id : undefined}
      onClick={() => { focusLast.current = false; setOpen(!open); }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          focusLast.current = event.key === 'ArrowUp';
          setOpen(true);
        }
      }}
    >{label}<Icon name="chevron" /></button>
    {open && <div className="column-dropdown" data-align={align} role="menu" aria-label={`${label} column`} id={id} ref={menu} onKeyDown={navigate}>
      {groups.map((group) => <div className="column-menu-group" role="group" aria-label={group.label} key={group.label}>
        <p className="column-menu-label" aria-hidden="true">{group.label}</p>
        {group.options.map((option) => <button key={option.label} type="button" role="menuitemradio" aria-checked={option.selected} tabIndex={-1}
          onClick={() => { option.onSelect(); close(); }}
        ><span>{option.label}</span>{option.count !== undefined && <span className="column-option-count">{option.count}</span>}<Icon name="check" className={option.selected ? '' : 'unchecked'} /></button>)}
      </div>)}
    </div>}
  </div>;
}
