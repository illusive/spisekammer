// The fields for a new thing, shared by "Tilføj" and the scanner (S-006, S-021, S-022, S-025): where
// it goes (buttons, or a dropdown above three places), a name, an optional size (a number with a
// unit dropdown) beside the count, and an optional date: a day in the fridge, a month elsewhere. The
// place stays for the next thing.
// One screen (S-025): no "Slags" here (it is guessed from the name or the lookup, and can be changed
// in the thing's sheet), and the button stays at the bottom of the sheet even when the form scrolls
// (large text, the keyboard).

import { useRef, useState } from 'react';
import { Stepper } from '../components/Stepper';
import { Button, FieldLabel, fieldClass } from '../components/ui';
import type { Lang, Strings } from '../i18n/strings';
import { DateField } from '../keeping/DateInfo';
import { precisionFor, type DatePrecision } from '../keeping/rules';
import { tidyName } from '../lib/name';
import { placeOf } from '../places';
import { guessCategory, type Category } from './categories';
import { MAX_COUNT, type NewItem } from './model';
import { useOrderedPlaces } from './orderedPlaces';
import { PlaceField } from './PlaceField';
import { SizeField, sizeStart } from './SizeField';
import { sizeFromInput, type SizeUnit } from './size';
import { useInventory } from './store';

export interface FormStart {
  name?: string;
  category?: Category | null;
  size?: string;
  barcode?: string;
  count?: number;
}

export function ItemForm(props: {
  start: FormStart;
  placeId: string;
  onPlace: (placeId: string) => void;
  idPrefix: string;
  lang: Lang;
  s: Strings;
  autofocusName?: boolean;
  submitLabel: string;
  onSubmit: (item: NewItem) => void;
}) {
  const { start, placeId, onPlace, idPrefix, lang, s, autofocusName, submitLabel, onSubmit } = props;
  const [name, setName] = useState(start.name ?? '');
  const [found, setFound] = useState<Category | null>(start.category ?? null); // from a scan's lookup or memory
  const [count, setCount] = useState(start.count ?? 1);
  const [size, setSize] = useState<{ text: string; unit: SizeUnit }>(() => sizeStart(undefined, undefined, start.size, lang));
  const [date, setDate] = useState<{ date: string; precision: DatePrecision } | null>(null);
  const [missing, setMissing] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const allPlaces = useInventory().places;
  const ordered = useOrderedPlaces(s);
  const precision = precisionFor(placeOf(allPlaces, placeId)?.kind ?? 'pantry');

  // A day given in the fridge does not fit the month field elsewhere, or the other way.
  const shownDate = date?.precision === precision ? date : null;

  const category: Category = found ?? guessCategory(name) ?? 'other';

  const submit = () => {
    const trimmed = tidyName(name);
    if (!trimmed) {
      setMissing(true);
      nameRef.current?.focus();
      return;
    }
    const read = sizeFromInput(size.text, size.unit);
    const multiplier = read && 'amount' in read && read.count ? read.count : 1;
    onSubmit({
      name: trimmed,
      category,
      placeId,
      count: Math.min(MAX_COUNT, count * multiplier),
      ...(read && 'amount' in read ? { amount: read.amount, unit: read.unit } : read ? { sizeText: read.sizeText } : {}),
      ...(start.barcode ? { barcode: start.barcode } : {}),
      ...(shownDate ? { date: shownDate.date, datePrecision: shownDate.precision } : {}),
    });
    // Ready for the next one, in the same place and with the same unit.
    setName('');
    setFound(null);
    setCount(1);
    setSize((sz) => ({ text: '', unit: sz.unit }));
    setDate(null);
    setMissing(false);
    // Typing things in one after another: back to the name. After a scan the sheet closes, and
    // focusing a field in it would only flash the keyboard (S-016).
    if (autofocusName) nameRef.current?.focus();
  };

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <PlaceField
        name={`${idPrefix}-place`}
        legend={s.place}
        value={placeId}
        onChange={(id) => {
          onPlace(id);
          // Typing things in: after picking the place, straight on with the name. At once, so an
          // iPhone keeps the keyboard (focus only opens it within the tap), and once more after the
          // tap, as some browsers move focus to the tapped button afterwards.
          if (autofocusName) {
            nameRef.current?.focus({ preventScroll: true });
            window.setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 0);
          }
        }}
        places={ordered}
        s={s}
      />
      <div className="flex flex-col gap-1">
        <FieldLabel htmlFor={`${idPrefix}-name`}>{s.name}</FieldLabel>
        <input
          ref={nameRef}
          id={`${idPrefix}-name`}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setMissing(false);
          }}
          placeholder={s.namePlaceholder}
          data-autofocus={autofocusName ? '' : undefined}
          autoComplete="off"
          autoCapitalize="sentences"
          enterKeyHint="done"
          aria-invalid={missing || undefined}
          aria-describedby={missing ? `${idPrefix}-name-missing` : undefined}
          className={fieldClass}
        />
        {missing ? (
          <p id={`${idPrefix}-name-missing`} role="alert" className="text-sm font-semibold text-danger">
            {s.nameMissing}
          </p>
        ) : null}
      </div>
      {/* Side by side; with large text the count wraps under the size. */}
      <div className="flex flex-wrap items-end gap-x-[12px] gap-y-3">
        <div className="min-w-[10rem] flex-1">
          <SizeField idPrefix={idPrefix} text={size.text} unit={size.unit} onChange={(text, unit) => setSize({ text, unit })} s={s} />
        </div>
        <Stepper label={s.count} value={count} min={1} max={MAX_COUNT} onChange={setCount} stacked />
      </div>
      <DateField idPrefix={idPrefix} precision={precision} date={shownDate?.date} onChange={setDate} s={s} lang={lang} thisYear={new Date().getFullYear()} />
      {/* Stays at the bottom of the sheet while the form scrolls under it; it takes over the sheet's
          bottom padding (and the home bar's inset). Sticky stops at the padding's edge, hence the
          negative bottom. */}
      <div className="sticky -bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-10 -mx-[18px] -mb-[max(1.5rem,env(safe-area-inset-bottom))] border-t border-line-soft bg-background px-[18px] pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <Button type="submit" variant="primary" arrow>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
