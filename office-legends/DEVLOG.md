# Development log

## 0.1.0: first playable version

### Complete

- Title screen, character creation, settings, credits, four save slots, Continue.
- Chapters 1 to 3 of the story, ten quests, three bosses, three endings depending on choices and standing.
- Ulaanbaatar overworld (Peace Avenue, Sükhbaatar Square, Blue Sky, ger district, amusement park, Tuul River, Zaisan, Bogd Khan forest), Main Office (4 floors), Credit Rating Agency (2 floors), café, store, ger, and the ruins of Nomt (3 maps) with two puzzles.
- Traffic that obeys lights and stops for people, pedestrians, followers, falling leaves, snow and petals, torchlight.
- Turn-based combat: eight elements, nine ailments, stances, telegraphed attacks, pair skills, ten classes.
- Inventory, equipment, skill trees, party and reserve, bonds, faction standing, shops, map, quest log.
- Thirteen original themes and about thirty sound effects.
- Keyboard, mouse and touch. Reduced-flash option, which also follows the system's reduced-motion setting.

### Not built yet

- **Chapters 4 and 5, the remaining four seals, and the true final boss.** The Sentinel uses the final boss theme for now.
- **The real roster.** No employee information has been supplied, so all twelve characters are invented stand-ins.
- Summer exists as artwork but no chapter uses it yet.
- Multiplayer: only the contract and the replay log exist.
- Game controller support, Mongolian translation, and a way to export or import saves.
- Deeper use of bonds: they unlock pair skills, but there are no personal quest lines except The Empty Desk.

### Known limitations

- Party members can stand visually on a townsperson's tile, because followers are decoration and do not block.
- Cars are also decoration: they brake for you, and you wait for them, but they cannot hurt anyone.
- On a phone held upright the text is small. Sideways is better.
- Boss balance was tuned with an automatic player, not with people. Expect to adjust it after real playtests.
- The music was checked by measurement (levels, note lengths, no clipping), not yet by a musician.

### Technical decisions

- **Rules separate from graphics.** The whole story can be played in milliseconds by a test, which caught unreachable doors, a status effect that never expired, and quest markers that did nothing.
- **Story roles instead of names.** Dialogue refers to `{mentor}` or `{taxLead}`; a casting file decides who that is. Real people can be added, swapped or removed without editing the story.
- **Real names stay out of Git.** The repository is public, so roster files for real people are ignored by default.
- **Art and music from code.** Keeps everything original and consistent, and the download small. Hand-drawn sprites can replace any painter one at a time.
- **384×216 canvas scaled by CSS.** Menus are normal HTML, so text stays sharp and works with screen readers and any keyboard layout.
- **Saves are written, read back and compared** before the game says "Saved".

### Next

1. Playtest with a few colleagues and adjust difficulty and pacing.
2. Collect approved roster records and cast the story roles.
3. Chapter 4 (second and third seals, summer), then Chapter 5 and the final boss.
4. Save export and import; controller support; Mongolian text.
