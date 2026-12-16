import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { Check, ChevronDown, type LucideIcon } from "lucide-react";

export type TopicOption = {
  value: string;
  label: string;
  hint: string;
  icon: LucideIcon;
};

type TopicSelectProps = {
  value: string;
  options: TopicOption[];
  onChange: (value: string) => void;
};

export function TopicSelect({ value, options, onChange }: TopicSelectProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );
  const selected = options[selectedIndex] ?? options[0];
  const SelectedIcon = selected?.icon;

  useEffect(() => {
    if (!open) return;
    setActive(selectedIndex);
  }, [open, selectedIndex]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => {
      listRef.current
        ?.querySelector<HTMLElement>('[data-index="' + active + '"]')
        ?.scrollIntoView({ block: "nearest" });
    });
    return () => cancelAnimationFrame(id);
  }, [open, active]);

  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) {
          setOpen(true);
          setActive(selectedIndex);
        } else {
          setActive((index) => Math.min(options.length - 1, index + 1));
        }
        break;
      case "ArrowUp":
        event.preventDefault();
        if (!open) {
          setOpen(true);
          setActive(selectedIndex);
        } else {
          setActive((index) => Math.max(0, index - 1));
        }
        break;
      case "Home":
        if (open) {
          event.preventDefault();
          setActive(0);
        }
        break;
      case "End":
        if (open) {
          event.preventDefault();
          setActive(options.length - 1);
        }
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (open) choose(active);
        else setOpen(true);
        break;
      case "Escape":
        if (open) {
          event.preventDefault();
          setOpen(false);
        }
        break;
      case "Tab":
        if (open) setOpen(false);
        break;
    }
  }

  if (!selected || !SelectedIcon) return null;

  return (
    <div className="topic-select" ref={rootRef}>
      <button
        type="button"
        ref={buttonRef}
        role="combobox"
        className="topic-select__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? listId + "-" + active : undefined}
        aria-label={"Что нужно сделать: " + selected.label}
        onClick={() => setOpen((isOpen) => !isOpen)}
        onKeyDown={onKeyDown}
      >
        <span className="topic-select__icon" aria-hidden="true">
          <SelectedIcon size={16} />
        </span>
        <span className="topic-select__value">{selected.label}</span>
        <ChevronDown className="topic-select__chevron" size={17} aria-hidden="true" />
      </button>

      {open && (
        <div
          className="topic-select__panel"
          role="listbox"
          id={listId}
          aria-label="Что нужно сделать"
          ref={listRef}
          tabIndex={-1}
        >
          {options.map((option, index) => {
            const Icon = option.icon;
            const isSelected = option.value === value;
            return (
              <button
                type="button"
                role="option"
                id={listId + "-" + index}
                key={option.value}
                data-index={index}
                aria-selected={isSelected}
                tabIndex={-1}
                className={
                  "topic-select__option" +
                  (index === active ? " is-active" : "") +
                  (isSelected ? " is-selected" : "")
                }
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(index)}
              >
                <span className="topic-select__option-icon" aria-hidden="true">
                  <Icon size={15} />
                </span>
                <span className="topic-select__option-copy">
                  <span className="topic-select__option-label">{option.label}</span>
                  <span className="topic-select__option-hint">{option.hint}</span>
                </span>
                <Check
                  className="topic-select__check"
                  size={15}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      )}

      <input type="hidden" name="topic" value={value} />
    </div>
  );
}
