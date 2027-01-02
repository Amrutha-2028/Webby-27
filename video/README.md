# Lesson videos

Source for the narrated lesson videos. `sample.html` draws every frame from a time in seconds, `goat.js` is the mascot, and `data.js` holds the subtitle and mouth timings.

1. `prep.py` makes the voice (Kokoro, voice `am_fenrir`) and the word timings. The voice files go in `model/`.
2. Rhubarb Lip Sync turns the voice into mouth shapes (`a/mouth.json`).
3. `mix.py` adds the sound effects.
4. `OUT=full node shot.js all 447` saves the frames. ffmpeg joins them with the sound.

Not stored here: fonts (Chakra Petch and Space Mono, from Google Fonts, in `fonts/`), the voice model, and the clip frames in `pip/`.

## Credits
- Robot clip: NASA, "Can Robots Take Care of Spacecraft?" (2021), images.nasa.gov, ID ARC-20210810-AAV3354. Seconds 45.6 to 46.7 and 64 to 65.9. The red "SOCK" box was added.
- Robot picture: Lesson 1 slides.
- Voice: AI voice, Kokoro (Apache 2.0). Mouth timing: Rhubarb Lip Sync (MIT).

## Paper version (`paper/`)
The second sample: cut paper filmed like stop motion, 12 pictures a second.

1. `cbv.py` makes the voice lines, `asm.py go` joins them and finds the word timings. Rhubarb makes the mouth shapes. Both end up in `data2.js`.
2. `shapes.js` draws the flat pieces and `cut.py` turns them into textured paper (`sp/`).
3. `mix2.py` makes the paper, tape, marker and stamp sounds.
4. `OUT=full node shot2.js all 210` saves the frames.

Run these from one working folder. Not stored here: `tex/`, `sp/`, `fonts/`, `pip/`, `img/`.

Credits: paper and wood textures from ambientCG (CC0). Voice: AI voice, Chatterbox by Resemble AI (MIT). Fonts: Covered By Your Grace, Barlow and Chakra Petch (Google Fonts). Same NASA clip and robot picture as above. The red circle and "sock!" were added.

## The 7 lessons (`lessons/`)
Same paper stop motion look, one engine for all seven.

- `scripts/L1.txt` to `L7.txt`: what the goat says. `# name color` starts a new page, `@a` marks the word a piece lands on, `[384,000|three hundred...]` is shown one way and said another.
- `scenes/L1.js` to `L7.js`: what's on each page. `scenes/crops.js`: which parts of the slides are used.
- `engine.html` + `engine.js`: draws any moment of any lesson (`engine.html?L=3`).
- `icons.js`: the cut-out drawings.

To remake a lesson:

1. `say.py 0 1` records the voice, `hear.py N` checks the words against the script, `align.py N` finds when each word starts.
2. `make.sh N prep` sets the timing, mouth shapes, paper pieces and sounds.
3. `make.sh N render` draws the frames and makes the video. `gaps.py N` lists empty stretches, `overlap.py` lists labels that run into each other.

The finished videos are in `../videos`, in a lighter version for the site. Not stored here: `tex/`, `fonts/`, `sp/`, `clip/`, `crop/`, `voice/` and the models.

### Clip credits
All from NASA (images.nasa.gov). NASA doesn't endorse this project.

| Lesson | Clip | NASA ID |
|---|---|---|
| 1 | Astrobee robot and the sock | ARC-20210810-AAV3354 |
| 2 | Space tomatoes | jsc2023m000212_The_Case_of_the_Missing_Space_Tomatoes |
| 3 | Earth at night | GSFC_20170412_Lights_m12573_EarthAtNight |
| 4 | Fruit punch in space | jsc2020m000202_Fruit-Punch_and_Foam |
| 5 | Moon phases | jsc2020m000081-STEMonstrations_Moon_Phases |
| 6 | Mural being painted | KSC-20210726-MH-GEB01- Press_Site_Mural |
| 7 | Computer room | ARC-20190821-AAV3214-ModularSupercomputer-BRollResource-NASAWeb |

Slide pictures: our own lesson slides. Fonts: also Montserrat (Google Fonts). Voice: AI voice, Chatterbox by Resemble AI (MIT). Word timing: torchaudio. Word check: Whisper.
