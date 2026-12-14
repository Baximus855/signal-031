# Relay Beachhead

The opening mission prototype for **Signal 031 · Part VI**. Creator, writer and director · Clayton Bax, ONYX Digital Intelligence.

Capture the two relays and hold them for twelve seconds after repelling the resistance convoy. The chapter opens with Line One ready at the coast. The prototype is a single sector of the wider RTS chapter.

## Build and test

From the anthology root in Termux or on a desktop shell:

```sh
python3 source-part6/build.py
node source-part6/tests.cjs
python3 -m http.server 8080 --bind 127.0.0.1
```

Open `http://127.0.0.1:8080/part6.html`. The built file has inline code and local fonts and can also play by itself. The two bundled fonts retain their SIL Open Font licences in the fonts directory.

## Controls

| Action | Touch or mouse | Keyboard |
| --- | --- | --- |
| Pick a squad | Tap it or choose it in Squads | Tab to the squad button. A selects all |
| Move or attack | Tap a clear tile or a visible hostile | Focus the map. Arrow keys move the cursor. Enter issues the order |
| Capture or defend | Tap the relay or its action in Squads | 1 for the pier. 2 for the ridge |
| Place a building | Choose Build, choose a type, tap a tile and confirm | Tab to the type, then use the map cursor and confirm |
| Inspect the map | Drag, pinch, use + / −, or tap the inset | Use + / − to zoom |
| Pause | Tap Pause. Orders can still be assigned | P |

Place the extractor on the captured Pier Relay. Build a generator before relying on the assembly yard. Keep at least one squad at the pier while bringing reinforcements up from the assembly yard. The mobile Controls menu includes the field log and a mission restart.

## Integration

- The simulation is fixed at 20 Hz. The renderer draws a cached tile map and fog layer independently. Map data, simulation, rendering, sound and browser controls are separate modules.
- A checkpoint under `onyx.signal031.beachhead.v1` holds mission state, orders, structures and queued production. It is saved on commands, periodically during play, and when the page is hidden.
- The optional Part V handoff reads `onyx.signal031.part5.handoff.v1` with the JSON value `{"schema":1,"chapter":5,"relay":"authorised"}`. Part V can supply it when its final relay scene is implemented. The standalone opening uses the same mission rules.
- Rebuild `part6.html` before reviewing the source. If it enters the anthology release, include it in `sw.js` and recompute the cache ID against all listed assets. This checkout includes that precache entry for test deployments.
