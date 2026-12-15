// Add a house: three questions, one at a time, built from Material 3's tabs, buttons, switch and text field.
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { colorName, GLAZES, inWords, MOST_COLORS } from '../_data/colors';
import { ERAS } from '../_data/eras';
import { type HouseChoice, subjectOf } from '../_data/houseChoice';
import { PICTURES } from '../_data/pictures';
import styles from './HouseMaker.module.css';
import { SketchPad } from './SketchPad';

interface HouseMakerProps {
  choice: HouseChoice;
  onChange: (choice: HouseChoice) => void;
  /** Each tradition's tile, by its ID. */
  tiles: Record<string, string>;
  firstStep: number;
  error: string | null;
  onTouch: () => void;
  onStroke: () => void;
  onBuild: () => void;
  onClose: () => void;
}

const STEPS = ['Tradition', 'Picture', 'Colors'];
const SURPRISE = 'conic-gradient(from 45deg, #1f4e9e 25%, #f0bf2f 0 50%, #1c9a9c 0 75%, #a94a2c 0)';

const wheelOf = (colors: string[]): CSSProperties => ({
  background: `conic-gradient(${colors.map((hex, i) => `${hex} ${(i / colors.length) * 100}% ${((i + 1) / colors.length) * 100}%`).join(', ')})`,
});

export function HouseMaker({
  choice,
  onChange,
  tiles,
  firstStep,
  error,
  onTouch,
  onStroke,
  onBuild,
  onClose,
}: HouseMakerProps) {
  const [step, setStep] = useState(firstStep);
  const [drawing, setDrawing] = useState(false);
  const [clears, setClears] = useState(0);
  const tabsRef = useRef<HTMLDivElement | null>(null);

  const set = (part: Partial<HouseChoice>) => {
    onTouch();
    onChange({ ...choice, ...part });
  };
  const goTo = (next: number) => {
    onTouch();
    setDrawing(false);
    setStep(next);
  };

  const traditions = choice.styleIds.map(id => ERAS.find(era => era.id === id)!);
  const ownColors = [...new Set(traditions.flatMap(era => era.palette.map(swatch => swatch.hex)))];
  const picture = PICTURES.find(one => one.id === choice.subject);
  const { prompt, drawing: usedDrawing } = subjectOf(choice);
  const isSurprise = !prompt && !usedDrawing;

  // A click switches tradition. Only while blending does it add a second, or take one away.
  const pickTradition = (id: string) => {
    const { styleIds } = choice;
    if (!choice.blending) set({ styleIds: [id] });
    else if (!styleIds.includes(id)) set({ styleIds: [styleIds[0]!, id] });
    else if (styleIds.length > 1) set({ styleIds: styleIds.filter(one => one !== id) });
  };

  const tabPictures = [
    <span key='t' className={styles.tabTiles}>
      {traditions.map(era => (
        <img key={era.id} src={tiles[era.id]} alt='' />
      ))}
    </span>,
    picture || usedDrawing ? (
      <img key='p' src={picture?.image ?? usedDrawing!} alt='' />
    ) : (
      <span key='p' className={styles.tabMark}>{prompt ? 'Aa' : '?'}</span>
    ),
    <span key='c' className={styles.tabWheel} style={wheelOf(choice.colors.length ? choice.colors : ownColors)} />,
  ];

  const subjectName = picture?.name ?? (prompt ? `“${prompt}”` : usedDrawing ? 'Your drawing' : 'A surprise');

  return (
    <form
      className={styles.maker}
      onSubmit={event => {
        event.preventDefault();
        if (step < STEPS.length - 1) goTo(step + 1);
        else onBuild();
      }}
    >
      <header className={styles.header}>
        <h2>Add a house</h2>
        <button type='button' className={styles.iconButton} onClick={onClose} aria-label='Close'>
          <svg width='24' height='24' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
            <path d='M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z' />
          </svg>
        </button>
      </header>

      <div
        ref={tabsRef}
        className={styles.tabs}
        role='tablist'
        aria-label='Steps'
        onKeyDown={event => {
          const move = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
          const next = step + move;
          if (!move || next < 0 || next >= STEPS.length) return;
          goTo(next);
          tabsRef.current?.querySelectorAll('button')[next]?.focus();
        }}
      >
        {STEPS.map((name, i) => (
          <button
            key={name}
            type='button'
            role='tab'
            id={`maker-tab-${i}`}
            aria-selected={step === i}
            aria-controls='maker-panel'
            tabIndex={step === i ? 0 : -1}
            onClick={() => goTo(i)}
          >
            {tabPictures[i]}
            <span className={styles.tabLabel}>{name}</span>
          </button>
        ))}
      </div>

      <div className={styles.panel} id='maker-panel' role='tabpanel' aria-labelledby={`maker-tab-${step}`}>
        {step === 0 && (
          <>
            <div className={styles.question}>
              <h3>{choice.blending ? 'Which two traditions should it blend?' : 'Which tradition should it follow?'}</h3>
              <label className={styles.switchRow}>
                Blend two
                <input
                  type='checkbox'
                  role='switch'
                  className={styles.switch}
                  checked={choice.blending}
                  onChange={() =>
                    set({
                      blending: !choice.blending,
                      styleIds: choice.blending ? choice.styleIds.slice(0, 1) : choice.styleIds,
                    })
                  }
                />
              </label>
            </div>
            <div className={`${styles.grid} ${styles.seven}`}>
              {ERAS.map(era => (
                <button
                  key={era.id}
                  type='button'
                  className={styles.choice}
                  aria-pressed={choice.styleIds.includes(era.id)}
                  onClick={() => pickTradition(era.id)}
                >
                  <img src={tiles[era.id]} alt='' draggable={false} />
                  <span>{era.name}</span>
                  <small>{era.period}</small>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 1 && !drawing && (
          <>
            <div className={styles.question}>
              <h3>What should be painted on it?</h3>
              <p>{picture?.about ?? (isSurprise ? 'We’ll think of something.' : 'Your own idea.')}</p>
            </div>
            <div className={`${styles.grid} ${styles.eight}`}>
              <button
                type='button'
                className={styles.choice}
                aria-pressed={isSurprise}
                onClick={() => set({ subject: 'surprise' })}
              >
                <i className={styles.surprise} style={{ background: SURPRISE }} />
                <span>Surprise me</span>
              </button>
              {PICTURES.map(one => (
                <button
                  key={one.id}
                  type='button'
                  className={styles.choice}
                  aria-pressed={choice.subject === one.id}
                  onClick={() => set({ subject: one.id })}
                >
                  <img src={one.image} alt='' draggable={false} />
                  <span>{one.name}</span>
                </button>
              ))}
            </div>
            <div className={styles.own}>
              <label className={styles.textField}>
                <input
                  type='text'
                  value={choice.subject === 'own' ? choice.words : ''}
                  onChange={event => onChange({ ...choice, subject: 'own', words: event.target.value })}
                  placeholder=' '
                  maxLength={400}
                  autoComplete='off'
                />
                <span>Or describe your own</span>
              </label>
              <button
                type='button'
                className={styles.outlinedButton}
                onClick={() => {
                  set({ subject: 'own' });
                  setDrawing(true);
                }}
              >
                {choice.drawing ? 'Edit your drawing' : 'Draw your own'}
              </button>
            </div>
          </>
        )}

        {step === 1 && drawing && (
          <div className={styles.drawing}>
            {/* Clearing starts a new pad */}
            <SketchPad
              key={clears}
              drawing={choice.drawing}
              onDraw={next => onChange({ ...choice, subject: 'own', drawing: next })}
              onStroke={onStroke}
            />
            <div>
              <h3>Draw on the tile</h3>
              <p>Each stroke repeats around the middle, the way tile patterns do. It only needs to be a rough idea.</p>
              <div className={styles.buttons}>
                <button type='button' className={styles.tonalButton} onClick={() => setDrawing(false)}>
                  Done
                </button>
                <button
                  type='button'
                  className={styles.textButton}
                  disabled={!choice.drawing}
                  onClick={() => {
                    set({ drawing: null });
                    setClears(clears + 1);
                  }}
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 2 && <Colors choice={choice} ownColors={ownColors} set={set} />}
      </div>

      {error && (
        <p role='alert' className={styles.error}>
          {error}
        </p>
      )}

      <footer className={styles.footer}>
        <p>
          <strong>{subjectName}</strong> in {traditions.map(era => era.name).join(' with ')}
          {choice.colors.length > 0 && `, ${inWords(choice.colors.map(colorName))}`}
        </p>
        {step > 0 && (
          <button type='button' className={styles.textButton} onClick={() => goTo(step - 1)}>
            Back
          </button>
        )}
        <button type='submit' className={styles.filledButton}>
          {step < STEPS.length - 1 ? 'Next' : 'Build house'}
        </button>
      </footer>
    </form>
  );
}

interface ColorsProps {
  choice: HouseChoice;
  ownColors: string[];
  set: (part: Partial<HouseChoice>) => void;
}

function Colors({ choice, ownColors, set }: ColorsProps) {
  const { colors } = choice;
  const full = colors.length >= MOST_COLORS;
  const mixed = colors.filter(hex => !GLAZES.some(glaze => glaze.hex === hex));
  const pickerRef = useRef<HTMLInputElement | null>(null);
  // The color being mixed, so dragging in the picker changes one color rather than adding many.
  const mixingRef = useRef<string | null>(null);

  // React's onChange follows every move in the picker. The browser's own change event is when it's done.
  useEffect(() => {
    const picker = pickerRef.current;
    const done = () => {
      mixingRef.current = null;
    };
    picker?.addEventListener('change', done);
    return () => picker?.removeEventListener('change', done);
  }, []);

  const toggle = (hex: string) =>
    set({ colors: colors.includes(hex) ? colors.filter(one => one !== hex) : [...colors, hex] });

  const mix = (hex: string) => {
    const rest = colors.filter(one => one !== mixingRef.current);
    if (!rest.includes(hex) && rest.length < MOST_COLORS) set({ colors: [...rest, hex] });
    mixingRef.current = hex;
  };

  return (
    <>
      <div className={styles.question}>
        <h3>Which colors should it use?</h3>
        <p>{full ? `That’s all ${MOST_COLORS}. Take one away to change it.` : `Keep the tradition’s own, or pick up to ${MOST_COLORS}.`}</p>
      </div>
      <div className={`${styles.grid} ${styles.eight} ${styles.colors}`}>
        <button
          type='button'
          className={styles.choice}
          aria-pressed={colors.length === 0}
          onClick={() => set({ colors: [] })}
        >
          <i style={wheelOf(ownColors)} />
          <span>Traditional</span>
        </button>
        {[...GLAZES, ...mixed.map(hex => ({ name: colorName(hex), hex }))].map(glaze => (
          <button
            key={glaze.hex}
            type='button'
            className={styles.choice}
            aria-pressed={colors.includes(glaze.hex)}
            disabled={full && !colors.includes(glaze.hex)}
            onClick={() => toggle(glaze.hex)}
          >
            <i style={{ background: glaze.hex }} />
            <span>{glaze.name}</span>
          </button>
        ))}
        <label className={`${styles.choice} ${full ? styles.choiceOff : ''}`}>
          <i className={styles.anyColor}>+</i>
          <span>Any color</span>
          <input ref={pickerRef} type='color' defaultValue='#3f8f8a' disabled={full} onChange={event => mix(event.target.value)} />
        </label>
      </div>
    </>
  );
}
