// Design your house: three questions, one at a time, built from the Material 3 system's components.
import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/systems/material/components/button';
import { Icon } from '@/systems/material/components/icon';
import { IconButton } from '@/systems/material/components/icon-button';
import { Switch } from '@/systems/material/components/switch';
import { Tab, TabList, TabPanel, Tabs } from '@/systems/material/components/tabs';
import { TextField } from '@/systems/material/components/text-field';
import { colorName, GLAZES, inWords, MOST_COLORS } from '../_data/colors';
import { ERAS } from '../_data/eras';
import { drawingCanvas } from '../_data/drawing';
import { type HouseChoice, houseName, motifOf, motifsOf, subjectOf, wearerOf } from '../_data/houseChoice';
import { paintsPictures } from '../_data/painted';
import styles from './HouseMaker.module.css';
import { SketchPad } from './SketchPad';

interface HouseMakerProps {
  choice: HouseChoice;
  /** Nothing's picked yet, so the house is bare. */
  isBlank: boolean;
  onChange: (choice: HouseChoice) => void;
  /** Each tradition's tile, by its ID. */
  tiles: Record<string, string>;
  firstStep: number;
  error: string | null;
  onTouch: () => void;
  onStroke: () => void;
  /** Puts the house on the street as it's drawn here. */
  onFinish: () => void;
  /** Has the model build it. Null where there's no model, which is everywhere but a local studio. */
  onBuild: (() => void) | null;
  /** Clears the house. Null while there's nothing to clear. */
  onStartOver: (() => void) | null;
  onClose: () => void;
}


const wheelOf = (colors: string[]): CSSProperties => ({
  background: `conic-gradient(${colors.map((hex, i) => `${hex} ${(i / colors.length) * 100}% ${((i + 1) / colors.length) * 100}%`).join(', ')})`,
});

export function HouseMaker({
  choice,
  isBlank,
  onChange,
  tiles,
  firstStep,
  error,
  onTouch,
  onStroke,
  onFinish,
  onBuild,
  onStartOver,
  onClose,
}: HouseMakerProps) {
  const [step, setStep] = useState(firstStep);
  const [drawing, setDrawing] = useState(false);
  const [clears, setClears] = useState(0);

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
  const traditionNames = traditions.map(era => era.name).join(' with ');
  const ownColors = [...new Set(traditions.flatMap(era => era.palette.map(swatch => swatch.hex)))];
  const paints = paintsPictures(choice.styleIds);
  const motifs = motifsOf(choice.styleIds);
  const motif = motifOf(choice);
  const steps = ['Tradition', paints ? 'Picture' : 'Pattern', 'Colors'];
  const { prompt, drawing: strokes } = subjectOf(choice);
  const usedDrawing = useMemo(() => strokes && drawingCanvas(strokes, 96).toDataURL(), [strokes]);
  // Only the model can paint from words.
  const needsModel = Boolean(prompt) && choice.subject === 'own' && !usedDrawing;
  const isTraditional = !prompt && !usedDrawing;
  const isBlend = traditions.length > 1;
  /** In a blend, a tile with this on it beside the other tradition's own, as they'll sit on the wall. */
  const beside = (subject: string, image: string) => {
    const wearer = wearerOf({ ...choice, subject });
    return (
      <i className={styles.ownTiles}>
        {traditions.map(era => (
          <img key={era.id} src={era.id === wearer ? image : tiles[era.id]} alt='' draggable={false} />
        ))}
      </i>
    );
  };
  /** Whose tiles change, named only when it's the same for every answer. */
  const painter = isBlend && paints ? traditions.find(era => paintsPictures([era.id]))!.name : null;

  // A click switches tradition. Only while blending does it add a second, or take one away.
  const pickTradition = (id: string) => {
    const { styleIds } = choice;
    if (!choice.blending) set({ styleIds: [id] });
    else if (!styleIds.includes(id)) set({ styleIds: [styleIds[0]!, id] });
    else if (styleIds.length > 1) set({ styleIds: styleIds.filter(one => one !== id) });
  };

  const tabPictures = [
    isBlank ? (
      <Icon key='t' name='grid_view' />
    ) : (
      <span key='t' className={styles.tabTiles}>
        {traditions.map(era => (
          <img key={era.id} src={tiles[era.id]} alt='' />
        ))}
      </span>
    ),
    motif || usedDrawing ? (
      <img key='p' src={motif?.image ?? usedDrawing!} alt='' />
    ) : (
      <Icon key='p' name={paints ? 'image' : 'interests'} />
    ),
    <span key='c' className={styles.tabWheel} style={wheelOf(choice.colors.length ? choice.colors : ownColors)} />,
  ];

  const subjectName = motif?.name ?? (prompt ? `“${prompt}”` : usedDrawing ? 'Your drawing' : null);

  const drawButton = (variant: 'text' | 'outlined') => (
    <Button
      variant={variant}
      icon='draw'
      onClick={() => {
        set({ subject: 'own' });
        setDrawing(true);
      }}
    >
      {choice.drawing ? 'Edit drawing' : variant === 'text' ? 'Draw it' : 'Draw your own'}
    </Button>
  );

  return (
    <form
      className={styles.maker}
      onSubmit={event => {
        event.preventDefault();
        if (step < steps.length - 1) goTo(step + 1);
        else if (needsModel && onBuild) onBuild();
        else onFinish();
      }}
    >
      <header className={styles.header}>
        <h2>Design your house</h2>
        <span className={styles.headerActions}>
          {onStartOver && (
            <Button
              variant='text'
              icon='restart_alt'
              onClick={() => {
                onStartOver();
                goTo(0);
              }}
            >
              Start over
            </Button>
          )}
          <IconButton icon='close' label='Close' className='-mr-2' onClick={onClose} />
        </span>
      </header>

      <Tabs value={step} onValueChange={next => goTo(next as number)} className='min-h-0'>
        <TabList className='-mx-5 mt-1' aria-label='Steps'>
          {steps.map((name, i) => (
            <Tab key={name} value={i} className={styles.tab} icon={<span className={styles.tabPicture}>{tabPictures[i]}</span>}>
              {name}
            </Tab>
          ))}
        </TabList>

        <TabPanel value={step} className={styles.panel}>
        {step === 0 && (
          <>
            <div className={styles.question}>
              <h3>{choice.blending ? 'Which two traditions should it blend?' : 'Which tradition should it follow?'}</h3>
              <label className={styles.switchRow}>
                Blend two
                <Switch
                  checked={choice.blending}
                  onCheckedChange={blending =>
                    set({ blending, styleIds: blending ? choice.styleIds : choice.styleIds.slice(0, 1) })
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
                  aria-pressed={!isBlank && choice.styleIds.includes(era.id)}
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
              <h3>
                {painter ? `What should the ${painter} tiles show?` : paints ? 'What should be painted on it?' : 'Which pattern should it have?'}
              </h3>
              {isBlend && <p>{painter ? `The ${traditions.find(era => era.name !== painter)!.name} tiles stay as they are.` : 'It goes on half the tiles. The rest stay as they are.'}</p>}
            </div>
            <div className={`${styles.grid} ${styles.eight}`}>
              <button
                type='button'
                className={styles.choice}
                aria-pressed={!isBlank && isTraditional}
                onClick={() => set({ subject: 'traditional' })}
              >
                <i className={styles.ownTiles}>
                  {traditions.map(era => (
                    <img key={era.id} src={tiles[era.id]} alt='' draggable={false} />
                  ))}
                </i>
                <span>Traditional</span>
              </button>
              {motifs.map(one => (
                <button
                  key={one.id}
                  type='button'
                  className={styles.choice}
                  aria-pressed={choice.subject === one.id}
                  onClick={() => set({ subject: one.id })}
                >
                  {isBlend ? beside(one.id, one.image) : <img src={one.image} alt='' draggable={false} />}
                  <span>{one.name}</span>
                </button>
              ))}
            </div>
            {onBuild ? (
              <TextField
                label='Or describe your own'
                value={choice.subject === 'own' ? choice.words : ''}
                onChange={event => onChange({ ...choice, subject: 'own', words: event.target.value })}
                maxLength={400}
                autoComplete='off'
                trailing={drawButton('text')}
              />
            ) : (
              <div>{drawButton('outlined')}</div>
            )}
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
                <Button variant='tonal' onClick={() => setDrawing(false)}>
                  Done
                </Button>
                <Button
                  variant='text'
                  disabled={!choice.drawing}
                  onClick={() => {
                    set({ drawing: null });
                    setClears(clears + 1);
                  }}
                >
                  Clear
                </Button>
              </div>
            </div>
          </div>
        )}

        {step === 2 && <Colors choice={choice} ownColors={ownColors} set={set} />}
        </TabPanel>
      </Tabs>

      {error && (
        <p role='alert' className={styles.error}>
          {error}
        </p>
      )}

      <footer className={styles.footer}>
        <p>
          {isBlank ? (
            'Pick one to start tiling.'
          ) : subjectName ? (
            <>
              <strong>{subjectName}</strong>
              {isBlend && !needsModel ? houseName(choice).slice(houseName(choice).indexOf(' in ')) : ` in ${traditionNames}`}
            </>
          ) : (
            <strong>{traditionNames}</strong>
          )}
          {choice.colors.length > 0 && `, ${inWords(choice.colors.map(colorName))}`}
        </p>
        {step > 0 && (
          <Button variant='text' onClick={() => goTo(step - 1)}>
            Back
          </Button>
        )}
        <Button type='submit' disabled={isBlank}>{step < steps.length - 1 ? 'Next' : needsModel && onBuild ? 'Build house' : 'Finish'}</Button>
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
        <p>{full ? `That’s all ${MOST_COLORS}. Take one away to change it.` : `Keep the tradition’s own, or pick up to ${MOST_COLORS} for the whole wall.`}</p>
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
