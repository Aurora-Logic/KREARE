import { useState } from 'react';
import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '../ui/input-group';

interface SearchFieldProps {
  id: string;
  /**
   * The accessible name. A filter toolbar has no room for a visible label and
   * the magnifier already says what the field is, but a control with no name at
   * all is unusable with a screen reader.
   */
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  /** For a field that was just revealed: it is useless if the caret is elsewhere. */
  autoFocus?: boolean;
}

/**
 * The one search control.
 *
 * Composed from shadcn's InputGroup rather than written as a styled input, and
 * kept here rather than in a feature so every list shares one shape and one
 * clear affordance.
 *
 * `type="text"`, not `type="search"`: WebKit draws its own clear button inside
 * a search input, which would sit next to ours and give the field two X's that
 * behave differently.
 */
export function SearchField({
  id,
  label,
  value,
  onValueChange,
  placeholder,
  className,
  autoFocus = false,
}: SearchFieldProps) {
  // The field keeps what is typed itself. Most screens keep their search in
  // the address (?q=…), and a page's address changes as a React transition,
  // which lands a moment later: an input drawn from that value put each key
  // back to the old text first, and fast typing on a slow phone lost letters
  // ("kumar mehta" became "kmar mhta"). Values coming back from our own typing
  // are recognised and skipped; any other change (Clear filters, a link with
  // a search in it) replaces the text.
  const [text, setText] = useState(value);
  const [given, setGiven] = useState(value);
  const [sent, setSent] = useState<string[]>([]);
  if (value !== given) {
    setGiven(value);
    const echo = sent.indexOf(value);
    if (echo >= 0) setSent(sent.slice(echo + 1));
    else {
      setSent([]);
      setText(value);
    }
  }
  const change = (next: string) => {
    setText(next);
    setSent((list) => [...list, next]);
    onValueChange(next);
  };
  return (
    // The 32px desktop density is too small to hit on a phone, so
    // the field takes the 44px floor on a coarse pointer — the same rule the
    // global stylesheet applies to buttons, which does not cover inputs.
    <InputGroup
      className={className}
    >
      <InputGroupAddon>
        <MagnifyingGlassIcon />
      </InputGroupAddon>
      <InputGroupInput
        id={id}
        type="text"
        role="searchbox"
        aria-label={label}
        // The caret sits at the text start, on top of the placeholder's first
        // letter, which reads as a struck-through "C". Fading the placeholder
        // while the field is focused leaves the caret alone on an empty field;
        // the hint returns the moment focus leaves. One place, so every search
        // across the app behaves the same.
        className="focus:placeholder:text-transparent"
        autoFocus={autoFocus}
        placeholder={placeholder}
        value={text}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        onChange={(event) => {
          change(event.target.value);
        }}
        onKeyDown={(event) => {
          // Esc clears the field it is typed in. Handled on the
          // element rather than in the shortcut registry because Esc there
          // means "close the screen", and a global handler that also emptied
          // fields would fire while a dialog was open.
          //
          // Propagation is only stopped when there is something to clear, so an
          // Esc in an already-empty field still reaches whatever surface is
          // listening for it.
          if (event.key === 'Escape' && text.length > 0) {
            event.preventDefault();
            event.stopPropagation();
            change('');
          }
        }}
      />
      {text.length > 0 ? (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            aria-label={`Clear ${label.toLowerCase()}`}
            onClick={() => {
              change('');
            }}
          >
            <XIcon />
          </InputGroupButton>
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  );
}
