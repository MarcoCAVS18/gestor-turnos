# Landing/auth background video

The looping background on Landing, Login, Register and the password pages
(`src/components/ui/BrandVideoBackground`). It shows faint shift cards in Orary's job
colours drifting over the brand gradient: no words, so it works in every language.

- `build.py`: writes the two [HyperFrames](https://github.com/heygen-com/hyperframes)
  compositions (HTML + GSAP), landscape 1920×1080 and portrait 1080×1920. The jobs, colours,
  column speed, opacity and glows are at the top of the file.
- `make.sh`: builds, renders and encodes the videos, then copies them into `public/assets`.

```bash
tools/auth-bg-video/make.sh
```

It needs Node 22.19+ and python3. HyperFrames and the FFmpeg/ffprobe binaries are installed
in a temp work folder (`$WORK`, default `$TMPDIR/orary-auth-bg`), not globally. HyperFrames
telemetry is turned off.

## Rules that keep the loop seamless

- Everything moves as a function of `p` (0 → 1 over 12 s) with whole-number frequencies,
  so the last frame matches the first.
- The columns move exactly one or two card sets per loop.
- No `Date.now()`, `Math.random()` or `repeat: -1`: HyperFrames renders by seeking frame by frame.

## Output

| File | Size |
| --- | --- |
| `public/assets/videos/auth-bg-land.mp4` (1920×1080, 24 fps, CRF 27) | ~1.65 MB |
| `public/assets/videos/auth-bg-port.mp4` (1080×1920, 24 fps, CRF 28) | ~1.37 MB |
| `public/assets/images/auth-bg-{land,port}.jpg` (first frame: poster and reduced-motion still) | ~90 KB |
