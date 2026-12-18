import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

export interface AccordionItemData {
  id: string;
  title: string;
  meta?: string;
  content: string;
}

interface AccordionProps {
  items: AccordionItemData[];
  defaultOpenId?: string;
  className?: string;
}

export function Accordion({ items, defaultOpenId, className = '' }: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? items[0]?.id ?? null);

  return (
    <div className={`border-t border-[var(--hairline)] ${className}`}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `accordion-panel-${item.id}`;
        const buttonId = `accordion-btn-${item.id}`;

        return (
          <div key={item.id} className="border-b border-[var(--hairline)]">
            <button
              id={buttonId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="w-full py-5 px-2 -mx-2 rounded-[4px] flex items-center justify-between gap-4 text-left cursor-pointer group hover:bg-[rgba(0,0,0,0.05)] transition-colors duration-200"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 min-w-0">
                <span className="text-[15px] sm:text-[16px] font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors duration-240">
                  {item.title}
                </span>
                {item.meta && (
                  <span className="label-kicker text-[var(--ink-soft)] shrink-0">{item.meta}</span>
                )}
              </div>
              <span
                className="w-8 h-8 rounded-[4px] border border-[var(--hairline)] flex items-center justify-center shrink-0 text-[var(--ink)] group-hover:border-[var(--ink)] transition-colors duration-240"
                aria-hidden="true"
              >
                {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              </span>
            </button>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="pb-6 pr-10 text-[15px] leading-[1.6] text-[var(--ink-soft)] max-w-[70ch]"
            >
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
