// Every mark drawn for Design Studio's logo, in the order they were drawn, so a number always means the same drawing.
// Each is on a field 100 wide, with its ink from 14 to 86, and is one color.

type Shape = { d: string; /** Drawn as a line this wide, not filled. */ line?: number; turn?: string };
export type Idea = 'letter' | 'studio' | 'wing' | 'maker' | 'shapes';
export type Drawing = { id: number; name: string; idea: Idea; shapes: Shape[] };

export const marks: Drawing[] = [
  { id: 1, name: 'Built from parts', idea: 'letter', shapes: [{ d: 'M14 14h33v33h-33Z' }, { d: 'M14 53h33v33h-33Z' }, { d: 'M53 14A33 33 0 0 1 86 47H53Z' }, { d: 'M53 53H86A33 33 0 0 1 53 86Z' }] },
  { id: 2, name: 'Rough to smooth', idea: 'letter', shapes: [{ d: 'M14 14H50V22H62V30H70V38H78V50H86A36 36 0 0 1 50 86H14Z' }] },
  { id: 3, name: 'A half and its turn', idea: 'shapes', shapes: [{ d: 'M50 14A18 18 0 0 0 50 50ZM50 50A18 18 0 0 1 50 86Z' }] },
  { id: 4, name: 'Two halves', idea: 'shapes', shapes: [{ d: 'M50 14A24 24 0 0 0 50 62Z' }, { d: 'M50 38A24 24 0 0 1 50 86Z' }] },
  { id: 5, name: 'Piece taken out', idea: 'letter', shapes: [{ d: 'M10 20H46A30 30 0 0 0 46 80H10Z' }, { d: 'M58 20A30 30 0 0 1 58 80Z' }] },
  { id: 6, name: 'Engraved D', idea: 'letter', shapes: [{ d: 'M14 14h55.52v11.5h-55.52Z' }, { d: 'M14 26.6h66.88v9.8h-66.88Z' }, { d: 'M14 39.2h71.36v8.1h-71.36Z' }, { d: 'M14 51.8h71.65v6.4h-71.65Z' }, { d: 'M14 64.4h67.87v4.7h-67.87Z' }, { d: 'M14 77h57.99v3h-57.99Z' }] },
  { id: 7, name: 'Wing D', idea: 'letter', shapes: [{ d: 'M14 14h13v72h-13Z' }, { d: 'M30 14h11.2v72h-11.2Z' }, { d: 'M44.2 14h9.4v72h-9.4Z' }, { d: 'M56.6 15.53h7.6v68.93h-7.6Z' }, { d: 'M67.2 20.13h5.8v59.73h-5.8Z' }, { d: 'M76 27.37h4v45.25h-4Z' }] },
  { id: 8, name: 'Feather D', idea: 'letter', shapes: [{ d: 'M16 14H44C70 14 86 32 86 54H52L62 62H83C76 78 62 86 44 86H16Z' }] },
  { id: 9, name: 'Quarter pointer', idea: 'letter', shapes: [{ d: 'M16 16H84A68 68 0 0 1 16 84Z' }] },
  { id: 10, name: 'Pointer D', idea: 'letter', shapes: [{ d: 'M16 12L16 88L36 70H50A29 29 0 0 0 50 12Z' }] },
  { id: 11, name: 'Ball and stem', idea: 'letter', shapes: [{ d: 'M44 38A24 24 0 1 1 43.9 38Z' }, { d: 'M68 10h14v76h-14Z' }] },
  { id: 12, name: 'North light', idea: 'studio', shapes: [{ d: 'M10 86V44L38 18V44L66 18V44L90 22V86Z' }] },
  { id: 13, name: 'North light + door', idea: 'studio', shapes: [{ d: 'M12 86V46L50 16V46L88 16V86H58V62H42V86Z' }] },
  { id: 14, name: 'Bird', idea: 'wing', shapes: [{ d: 'M12 50H72A30 30 0 0 1 12 50Z' }, { d: 'M46 46A24 24 0 0 1 70 22V46Z' }, { d: 'M74 34L90 42L74 50Z' }] },
  { id: 15, name: 'Eye', idea: 'maker', shapes: [{ d: 'M8 50A42 42 0 0 1 92 50A42 42 0 0 1 8 50ZM50 32A18 18 0 1 0 50.1 32Z' }, { d: 'M43 43h14v14h-14Z' }] },
  { id: 16, name: 'Swatch fan', idea: 'maker', shapes: [{ d: 'M0 0H60A60 60 0 0 1 52 30Z', turn: 'translate(20 22) rotate(0)' }, { d: 'M0 0H60A60 60 0 0 1 52 30Z', turn: 'translate(20 22) rotate(32)' }, { d: 'M0 0H60A60 60 0 0 1 52 30Z', turn: 'translate(20 22) rotate(64)' }] },
  { id: 17, name: 'Doorway', idea: 'studio', shapes: [{ d: 'M14 14H86V86H64V50A14 14 0 0 0 36 50V86H14Z' }] },
  { id: 18, name: 'Sheet turned', idea: 'letter', shapes: [{ d: 'M14 14H50A36 36 0 0 1 50 86V50L14 86Z' }] },
  { id: 19, name: 'Corner in', idea: 'letter', shapes: [{ d: 'M14 14H50A36 36 0 0 1 50 86H40V60H14Z' }, { d: 'M14 66h20v20h-20Z' }] },
  { id: 20, name: 'Pixel leaves', idea: 'letter', shapes: [{ d: 'M14 40V86H50A36 36 0 0 0 50 14H40V40Z' }, { d: 'M14 14h20v20h-20Z' }] },
  { id: 21, name: 'Square and round', idea: 'letter', shapes: [{ d: 'M12 26h48v48h-48Z' }, { d: 'M66 26A24 24 0 0 1 66 74Z' }] },
  { id: 22, name: 'Slant cut', idea: 'letter', shapes: [{ d: 'M14 14H50A36 36 0 0 1 72 21.5L14 79.5Z' }, { d: 'M80 30A36 36 0 0 1 50 86H24Z' }] },
  { id: 23, name: 'Three rooms', idea: 'letter', shapes: [{ d: 'M14 14H50A36 36 0 0 1 50 86H14ZM26 26H44V74H26ZM56 28A24 24 0 0 1 73 44H56ZM56 56H73A24 24 0 0 1 56 72Z' }] },
  { id: 24, name: 'Stacked sheets', idea: 'letter', shapes: [{ d: 'M14 14H37A23 23 0 0 1 37 60H14Z' }, { d: 'M44 72H50A26 26 0 0 0 76 46V38', line: 10 }] },
  { id: 25, name: 'Quarter steps', idea: 'letter', shapes: [{ d: 'M14 62h24v24h-24Z' }, { d: 'M14 14H38V56H14Z' }, { d: 'M44 14A42 42 0 0 1 86 56H44Z' }, { d: 'M44 62H85A42 42 0 0 1 44 86Z' }] },
  { id: 26, name: 'Drop', idea: 'letter', shapes: [{ d: 'M14 14H50A36 36 0 1 1 14 50Z' }] },
  { id: 27, name: 'Drop with pixel', idea: 'letter', shapes: [{ d: 'M14 14H50A36 36 0 1 1 14 50ZM39 39H61V61H39Z' }] },
  { id: 28, name: 'Pinwheel', idea: 'shapes', shapes: [{ d: 'M52 14A34 34 0 0 1 86 48H52Z', turn: 'rotate(0 50 50)' }, { d: 'M52 14A34 34 0 0 1 86 48H52Z', turn: 'rotate(90 50 50)' }, { d: 'M52 14A34 34 0 0 1 86 48H52Z', turn: 'rotate(180 50 50)' }, { d: 'M52 14A34 34 0 0 1 86 48H52Z', turn: 'rotate(270 50 50)' }] },
  { id: 29, name: 'Two quarters', idea: 'letter', shapes: [{ d: 'M14 14H50V50H14Z' }, { d: 'M50 50V14A36 36 0 0 1 86 50Z' }, { d: 'M50 50H86A36 36 0 0 1 50 86Z' }] },
  { id: 30, name: 'Hinge', idea: 'letter', shapes: [{ d: 'M14 14h20v72h-20Z' }, { d: 'M40 14A36 36 0 0 1 76 47H40Z' }, { d: 'M40 53H76A36 36 0 0 1 40 86Z' }] },
  { id: 31, name: 'Lean-to studio', idea: 'studio', shapes: [{ d: 'M16 86V46L84 14V86ZM54 46H70V62H54Z' }] },
  { id: 32, name: 'Lean-to, tall light', idea: 'studio', shapes: [{ d: 'M14 86V48L62 20V86Z' }, { d: 'M68 16.5L86 6V86H68Z' }] },
  { id: 33, name: 'Studio + round', idea: 'studio', shapes: [{ d: 'M14 86V50A36 36 0 0 1 50 14V86Z' }, { d: 'M56 14L86 32V86H56Z' }] },
  { id: 34, name: 'Quarter wings', idea: 'wing', shapes: [{ d: 'M47 86A72 72 0 0 1 10 22V22H10A37 37 0 0 1 47 59Z' }, { d: 'M53 86A72 72 0 0 0 90 22A37 37 0 0 0 53 59Z' }] },
  { id: 35, name: 'Wings, two tiers', idea: 'wing', shapes: [{ d: 'M47 48V14A0 0 0 0 1 47 14A37 34 0 0 1 10 14A37 34 0 0 0 47 48Z' }, { d: 'M53 48A37 34 0 0 0 90 14H53Z' }, { d: 'M10 14H47V48A37 34 0 0 1 10 14Z' }, { d: 'M20 54H47V86A27 32 0 0 1 20 54Z' }, { d: 'M80 54H53V86A27 32 0 0 0 80 54Z' }] },
  { id: 36, name: 'One wing', idea: 'wing', shapes: [{ d: 'M14 14H86A34 22 0 0 1 52 36H14Z' }, { d: 'M14 41H72A32 20 0 0 1 40 61H14Z' }, { d: 'M14 66H56A30 20 0 0 1 26 86H14Z' }] },
  { id: 37, name: 'Bird of quarters', idea: 'wing', shapes: [{ d: 'M14 50H58V90A44 40 0 0 1 14 50Z' }, { d: 'M30 44A32 32 0 0 1 62 12V44Z' }, { d: 'M66 28A16 16 0 0 1 82 44H66Z' }] },
  { id: 38, name: 'Dividers, round head', idea: 'maker', shapes: [{ d: 'M38 24a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z' }, { d: 'M44 40H56L78 90H65L50 56L35 90H22Z' }] },
  { id: 39, name: 'Dividers, drawing', idea: 'maker', shapes: [{ d: 'M28 20a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z' }, { d: 'M33 34H43L24 86H12Z' }, { d: 'M43 34L76 70L68 78L36 42Z' }, { d: 'M24 92A60 60 0 0 0 86 62', line: 7 }] },
  { id: 40, name: 'Square meets circle', idea: 'shapes', shapes: [{ d: 'M12 12H62V62H12ZM88 60A28 28 0 1 1 32 60A28 28 0 1 1 88 60Z' }] },
  { id: 41, name: 'Lamp', idea: 'maker', shapes: [{ d: 'M22 40A26 26 0 0 1 74 14Z', turn: 'translate(6 2)' }, { d: 'M52 32L74 56L56 82', line: 8 }, { d: 'M36 80h40v8h-40Z' }] },
  { id: 42, name: 'Lamp, plain', idea: 'maker', shapes: [{ d: 'M14 48A30 30 0 0 1 74 48Z' }, { d: 'M70 20h10v60h-10Z' }, { d: 'M50 80h36v8h-36Z' }, { d: 'M39 54h10v10h-10Z' }] },
  { id: 43, name: 'Totem', idea: 'studio', shapes: [{ d: 'M26 34A24 24 0 0 1 74 34Z' }, { d: 'M26 39h48v22h-48Z' }, { d: 'M26 66H74V90H62A12 12 0 0 0 38 90H26Z' }] },
  { id: 44, name: 'Blocks', idea: 'shapes', shapes: [{ d: 'M14 52h34v34h-34Z' }, { d: 'M52 86A34 34 0 0 1 86 52V86Z' }, { d: 'M32 30a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z' }] },
  { id: 45, name: 'Eye of halves', idea: 'maker', shapes: [{ d: 'M8 48A42 36 0 0 1 92 48Z' }, { d: 'M38 54h24v24h-24Z' }] },
  { id: 46, name: 'Easel', idea: 'maker', shapes: [{ d: 'M20 14H80V62H20Z' }, { d: 'M30 68H42L32 92H20Z' }, { d: 'M58 68H70L80 92H68Z' }, { d: 'M45 68h10v16h-10Z' }] },
  { id: 47, name: 'Drafting table', idea: 'maker', shapes: [{ d: 'M10 48L78 14L90 36L22 70Z' }, { d: 'M46 64L58 58L70 90H58Z' }, { d: 'M20 82h30v8h-30Z' }] },
  { id: 48, name: 'Hand', idea: 'maker', shapes: [{ d: 'M14 52V26A8 8 0 0 1 30 26V52Z' }, { d: 'M34 52V20A8 8 0 0 1 50 20V52Z' }, { d: 'M54 52V14A8 8 0 0 1 70 14V52Z' }, { d: 'M14 57H68V86H40A26 26 0 0 1 14 60Z' }, { d: 'M73 57h15v15h-15Z' }] },
  { id: 49, name: 'Square path', idea: 'letter', shapes: [{ d: 'M20 86V20H80V80H40V42H60V60', line: 11 }] },
  { id: 50, name: 'Page and door', idea: 'studio', shapes: [{ d: 'M16 12H84V40H50V88H16Z' }, { d: 'M56 46L76 38V94L56 88Z' }] },
  { id: 51, name: 'Leaf pair', idea: 'wing', shapes: [{ d: 'M14 14H40A46 46 0 0 1 46 40V46H40A26 26 0 0 1 14 20Z' }, { d: 'M86 86H60A26 26 0 0 1 54 60V54H60A26 26 0 0 1 86 80Z' }, { d: 'M54 14h32v32h-32Z' }, { d: 'M14 54h32v32h-32Z' }] },
  { id: 52, name: 'Two makers', idea: 'maker', shapes: [{ d: 'M12 50A20 20 0 0 1 52 50V86H12Z' }, { d: 'M58 32H90V86H58Z' }] },
  { id: 53, name: 'Arch and pixel', idea: 'studio', shapes: [{ d: 'M14 86V50A36 36 0 0 1 86 50V86H64V50A14 14 0 0 0 36 50V86Z' }, { d: 'M42 72h16v14h-16Z' }] },
  { id: 54, name: 'Window light', idea: 'studio', shapes: [{ d: 'M14 14H46V46H14ZM54 14H86V46H54ZM14 54H46V86H14Z' }, { d: 'M54 54H86L54 86Z' }] },
  { id: 55, name: 'Nib', idea: 'maker', shapes: [{ d: 'M50 92L20 48V12H80V48ZM46 86V58A9 9 0 1 1 54 58V86Z' }] },
  { id: 56, name: 'Fold', idea: 'studio', shapes: [{ d: 'M14 14H86L50 50V86H14Z' }, { d: 'M86 22V86H57V52Z' }] },
  { id: 57, name: 'D window', idea: 'letter', shapes: [{ d: 'M14 14h30v30h-30Z' }, { d: 'M56 14A30 30 0 0 1 86 44H56Z' }, { d: 'M14 56h30v30h-30Z' }, { d: 'M86 56A30 30 0 0 1 56 86V56Z' }] },
  { id: 58, name: 'Three panes, one round', idea: 'studio', shapes: [{ d: 'M14 14h30v30h-30Z' }, { d: 'M56 14h30v30h-30Z' }, { d: 'M14 56h30v30h-30Z' }, { d: 'M56 71a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z' }] },
  { id: 59, name: 'Three panes, one corner', idea: 'letter', shapes: [{ d: 'M14 14h30v30h-30Z' }, { d: 'M56 14h30v30h-30Z' }, { d: 'M14 56h30v30h-30Z' }, { d: 'M86 56A30 30 0 0 1 56 86V56Z' }] },
  { id: 60, name: 'Pane ajar', idea: 'studio', shapes: [{ d: 'M14 14h30v30h-30Z' }, { d: 'M56 14h30v30h-30Z' }, { d: 'M14 56h30v30h-30Z' }, { d: 'M56 56L78 64V94L56 86Z' }] },
  { id: 61, name: 'Pane slid out', idea: 'studio', shapes: [{ d: 'M14 14h30v30h-30Z' }, { d: 'M14 56h30v30h-30Z' }, { d: 'M56 56h30v30h-30Z' }, { d: 'M64 6h30v30h-30Z' }] },
  { id: 62, name: 'Arched window', idea: 'studio', shapes: [{ d: 'M44 14V44H14A30 30 0 0 1 44 14Z' }, { d: 'M56 14A30 30 0 0 1 86 44H56Z' }, { d: 'M14 56h30v30h-30Z' }, { d: 'M56 56h30v30h-30Z' }] },
  { id: 63, name: 'Window, one round pane', idea: 'studio', shapes: [{ d: 'M14 14h30v30h-30Z' }, { d: 'M56 14A30 30 0 0 1 86 44H56Z' }, { d: 'M14 56h30v30h-30Z' }, { d: 'M56 56h30v30h-30Z' }] },
  { id: 64, name: 'Slant roof window', idea: 'studio', shapes: [{ d: 'M14 44V34L44 23.3V44Z' }, { d: 'M56 44V19L86 8.3V44Z' }, { d: 'M14 56h30v30h-30Z' }, { d: 'M56 56h30v30h-30Z' }] },
  { id: 65, name: 'Slant roof, one door', idea: 'studio', shapes: [{ d: 'M14 86V46L86 14V86H68V58H50V86Z' }] },
  { id: 66, name: 'Slant roof, tall panes', idea: 'studio', shapes: [{ d: 'M14 86V46L44 32.7V86Z' }, { d: 'M56 86V27.3L86 14V86Z' }] },
  { id: 67, name: 'Two roofs alike', idea: 'studio', shapes: [{ d: 'M12 86V42L46 14V86Z' }, { d: 'M54 86V42L88 14V86Z' }] },
  { id: 68, name: 'Three roofs alike', idea: 'studio', shapes: [{ d: 'M8 86V46L32 22V86Z' }, { d: 'M38 86V46L62 22V86Z' }, { d: 'M68 86V46L92 22V86Z' }] },
  { id: 69, name: 'Roof and pixel sun', idea: 'studio', shapes: [{ d: 'M14 86V62L86 30V86Z' }, { d: 'M18 14h24v24h-24Z' }] },
  { id: 70, name: 'Rising feathers', idea: 'wing', shapes: [{ d: 'M12 34C40 34 62 26 88 10C84 34 62 46 34 46H12Z' }, { d: 'M12 53H38C54 53 66 50 76 44C70 60 54 66 34 66H12Z' }, { d: 'M12 73H34C44 73 52 71 60 67C54 80 42 86 28 86H12Z' }] },
  { id: 71, name: 'Quarter feathers', idea: 'wing', shapes: [{ d: 'M14 14H86A34 34 0 0 1 52 42H14Z' }, { d: 'M14 48H68A24 24 0 0 1 44 68H14Z' }, { d: 'M14 74H50A14 14 0 0 1 36 86H14Z' }] },
  { id: 72, name: 'Feathers from a pixel', idea: 'wing', shapes: [{ d: 'M14 14h20v20h-20Z' }, { d: 'M40 14H88A40 40 0 0 1 48 54H40Z' }, { d: 'M14 40H34V86H14A0 0 0 0 1 14 86Z' }, { d: 'M40 60H62A24 24 0 0 1 40 86Z' }] },
  { id: 73, name: 'Dividers', idea: 'maker', shapes: [{ d: 'M39 12h22v22h-22Z' }, { d: 'M43 40H57L80 90H66L50 55L34 90H20Z' }] },
  { id: 74, name: 'Dividers, mid stride', idea: 'maker', shapes: [{ d: 'M34 12h22v22h-22Z' }, { d: 'M36 40H54L84 74A60 60 0 0 1 72 84L45 54L30 90H15Z' }] },
  { id: 75, name: 'Bench', idea: 'maker', shapes: [{ d: 'M20 40A30 30 0 0 1 80 40Z' }, { d: 'M10 47h80v14h-80Z' }, { d: 'M20 68h14v20h-14Z' }, { d: 'M66 68h14v20h-14Z' }] },
  { id: 76, name: 'Steps to a curve', idea: 'letter', shapes: [{ d: 'M14 14H50V26H62V38H74V50H86A36 36 0 0 1 50 86H14Z' }] },
  { id: 77, name: 'Square, slant, round', idea: 'shapes', shapes: [{ d: 'M8 36h24v24h-24Z' }, { d: 'M38 60V42L62 28V60Z' }, { d: 'M68 60V28A32 32 0 0 1 96 60Z' }] },
  { id: 78, name: 'Two and two', idea: 'shapes', shapes: [{ d: 'M44 14V44H14A30 30 0 0 1 44 14Z' }, { d: 'M56 14h30v30h-30Z' }, { d: 'M14 56h30v30h-30Z' }, { d: 'M86 56A30 30 0 0 1 56 86V56Z' }] },
  { id: 79, name: 'Arched window, one open', idea: 'studio', shapes: [{ d: 'M44 14V44H14A30 30 0 0 1 44 14Z' }, { d: 'M56 14A30 30 0 0 1 86 44H56Z' }, { d: 'M14 56h30v30h-30Z' }] },
  { id: 80, name: 'Arch, pixel inside', idea: 'studio', shapes: [{ d: 'M14 86V50A36 36 0 0 1 86 50V86H56V56H44V86Z' }] },
  { id: 81, name: 'Slant window, D foot', idea: 'studio', shapes: [{ d: 'M14 44V34L44 23.3V44Z' }, { d: 'M56 44V19L86 8.3V44Z' }, { d: 'M14 56h30v30h-30Z' }, { d: 'M86 56A30 30 0 0 1 56 86V56Z' }] },
  { id: 82, name: 'Studio roof', idea: 'studio', shapes: [{ d: 'M14 44A30 30 0 0 1 44 14V44Z' }, { d: 'M56 44A30 30 0 0 1 86 14V44Z' }, { d: 'M14 56h30v30h-30Z' }, { d: 'M56 56h30v30h-30Z' }] },
  { id: 83, name: 'Quarters going up', idea: 'shapes', shapes: [{ d: 'M14 56h30v30h-30Z' }, { d: 'M56 86V56A0 0 0 0 1 56 56H86A30 30 0 0 1 56 86Z' }, { d: 'M56 44V14H86A30 30 0 0 1 56 44Z' }] },
  { id: 84, name: 'North light, round door', idea: 'studio', shapes: [{ d: 'M12 86V44L50 16V44L88 16V86H62V74A12 12 0 0 0 38 74V86Z' }] },
];

export const mark = (id: number) => {
  const found = marks.find(m => m.id === id);
  if (!found) throw new Error(`No mark ${id}`);
  return found;
};

/** A mark in the color of the words around it. Its ink is 72% of `size`. */
export function Mark({ of, size, label, className = '' }: { of: Drawing; size?: number; /** What it's called, where nothing beside it says. */ label?: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={`overflow-visible ${className}`}>
      {of.shapes.map((s, i) => <path key={i} d={s.d} transform={s.turn} fillRule="evenodd" fill={s.line ? 'none' : 'currentColor'} stroke={s.line ? 'currentColor' : undefined} strokeWidth={s.line} />)}
    </svg>
  );
}
