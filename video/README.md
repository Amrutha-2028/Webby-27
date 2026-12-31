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
