# GL1TCH3R

<p align="center"><strong>English</strong> · <a href="README.fr.md">French</a></p>

<p align="center">
  <a href="https://github.com/marcmalade/GL1TCH3R/releases/latest/download/GL1TCH3R-Android.apk"><img src="docs/media/android-en.svg" width="360" alt="Download the latest Android APK"></a>
</p>

GL1TCH3R generates full-screen glitch visuals that react to sound in portrait or landscape. The desktop web app and the Capacitor app for Android share the same WebGL 2 engine.

## Screenshots

Click a screenshot to open it full size. The first pair shows the same seed at two simulated audio levels.

<table>
  <tr>
    <td align="center" width="50%" valign="top">
      <strong>A quiet passage</strong><br>
      <a href="docs/media/gallery/dipole-quiet.jpg"><img src="docs/media/gallery/dipole-quiet.jpg" width="100%" alt="Fine blue and violet loops on a dark background"></a><br>
      A soft signal leaves room between the lines of the magnetic dipole.
    </td>
    <td align="center" width="50%" valign="top">
      <strong>The same seed on a hit</strong><br>
      <a href="docs/media/gallery/dipole-impact.jpg"><img src="docs/media/gallery/dipole-impact.jpg" width="100%" alt="Bright pink and cyan filaments converging in a vortex"></a><br>
      A sharp attack pulls the same curves together and lights up their edges.
    </td>
  </tr>
  <tr>
    <td align="center" width="50%" valign="top">
      <strong>Wire Horizon</strong><br>
      <a href="docs/media/gallery/wire-horizon.jpg"><img src="docs/media/gallery/wire-horizon.jpg" width="100%" alt="A grid of colored ribbons bending toward the horizon"></a><br>
      Follow the bass as it bends a grid of colored lines into a wave.
    </td>
    <td align="center" width="50%" valign="top">
      <strong>Gyroid Slice</strong><br>
      <a href="docs/media/gallery/gyroid.jpg"><img src="docs/media/gallery/gyroid.jpg" width="100%" alt="Orange and purple tiles wrapped around a spiral"></a><br>
      A slice through a repeating surface turns into a spiral of broken tiles.
    </td>
  </tr>
  <tr>
    <td align="center" width="50%" valign="top">
      <strong>Particle trails</strong><br>
      <a href="docs/media/gallery/vectors.jpg"><img src="docs/media/gallery/vectors.jpg" width="100%" alt="Two streams of blue particles curling around each other"></a><br>
      Short streaks trace the direction of each current. Tap the die to change the pattern.
    </td>
    <td align="center" width="50%" valign="top">
      <strong>Sonar Ghosts</strong><br>
      <a href="docs/media/gallery/sonar.jpg"><img src="docs/media/gallery/sonar.jpg" width="100%" alt="Yellow and blue ripples around a dark center"></a><br>
      The rings linger after a beat. Adjust Release to set how quickly they settle.
    </td>
  </tr>
  <tr>
    <td align="center" width="50%" valign="top">
      <strong>Sound and image inputs</strong><br>
      <a href="docs/media/gallery/inputs-en.jpg"><img src="docs/media/gallery/inputs-en.jpg" width="100%" alt="Input controls with microphone gate, image sources and MIDI Learn"></a><br>
      Choose a sound source, add a camera feed or symbols, then map a MIDI pad to the die.
    </td>
    <td align="center" width="50%" valign="top">
      <strong>Save a performance</strong><br>
      <a href="docs/media/gallery/library-en.jpg"><img src="docs/media/gallery/library-en.jpg" width="100%" alt="Saved seeds with buttons to save, share and import a preset"></a><br>
      Save a seed with its response settings and share it as a .gl1tch3r file.
    </td>
  </tr>
  <tr>
    <td align="center" width="50%" valign="top">
      <strong>Built-in guide</strong><br>
      <a href="docs/media/gallery/help-en.jpg"><img src="docs/media/gallery/help-en.jpg" width="100%" alt="Help screen showing the language selector and six quick guides"></a><br>
      Six short guides cover everything from choosing an input to projecting a set, in seven languages.
    </td>
    <td align="center" width="50%" valign="top">
      <strong>Seventh Moon</strong><br>
      <a href="docs/media/gallery/seventh-moon.jpg"><img src="docs/media/gallery/seventh-moon.jpg" width="100%" alt="Glowing green sigil and orbiting symbols on the credits screen"></a><br>
      Open the credits and tap Seventh Moon. Each tap rearranges the sigil and its orbiting symbols.
    </td>
  </tr>
</table>

## What's in V19

### Offline startup and HLS playback

- The production web app caches every file it needs to start offline during the first online visit. The cache version changes whenever the app files change.
- Open a local HLS playlist by selecting the `.m3u8` manifest and all its segments (`.ts`, `.m4s`, `.aac`, and others) together. GL1TCH3R rewrites the links locally. When the browser supplies relative paths, nested playlists can distinguish segments with the same filename in different folders.

### Live controls

- Open `SETTINGS` for inputs and audio response, `LOAD / SAVE` for seeds, and `HELP` for language, the manual and credits. Settings fit on a landscape tablet without vertical scrolling.
- The three audio inputs share one row, with the gate directly below the microphone. The camera and image bank share a second row. The sliders control energy, impacts, vocal presence and visual density.
- Tap the die at the bottom center to generate one new visual. The ID fades after five seconds. Hold the die to reopen settings. For a clear projection during a MIDI performance, switch off `ON-SCREEN DICE` and hold the background to reopen settings.
- MIDI Learn remembers the channel and note through Web MIDI on desktop and native MIDI on Android. The first note you assign immediately generates a seed. Pads only change the visual. Press MIDI Learn again to cancel learning.
- On desktop, press `Space` to randomize, `S` to open the source menu and `F` to toggle full screen.
- The interface and manual support English, French, German, Spanish, Chinese, Japanese and Arabic. The app remembers your language and uses localized dates, dynamic labels and a right-to-left layout for Arabic.
- The app saves sensitivity, mic gate, visual release, impacts, voice/lead, density, resolution, colors and MIDI mapping. Each saved preset also retains its gate and release settings.

### Visuals and presets

- Each roll draws from 66 procedural families, including lines, dots, moiré patterns, magnetic fields, spirals, polygons, glyphs, tunnels, topography, XY oscilloscopes, Voronoi cells, point clouds, processed camera images and 16 new mathematical geometries.
- The geometry library includes the Gielis superformula, Vogel phyllotaxis, φ/π and metallic ratios, modular tables, Chladni and Bessel membranes, gyroids, Clifford and De Jong attractors, Möbius strips, vesica shapes, Metatron’s cube, torus knots, Hopf fibers, Thue–Morse sequences and Ford/Farey circles.
- Three GPU passes combine 20 coordinate spaces, 24 distortion fields, 12 overlays, 16 feedback modes, 25 post-processing effects and eight motion modulators. Weighted choices produce millions of combinations.
- Each roll has a deterministic 64-bit `G8-…` ID. A seed file reproduces the graphics and response settings and includes a WebP thumbnail of the active symbol or camera image. Use `LOAD / SAVE` to load, save, import or share a `.gl1tch3r` file.
- Effects include GPU feedback, mirrors, kaleidoscopes, tiling, folds, lenses, polarization, datamoshing, blur, tearing, echoes and scanlines. About 9% of combinations use full-width horizontal tearing. It appears briefly on a strong hit in a single processing stage.
- `COLORS` switches between continuous grayscale and seven color families spanning VHS/RGB, analog, pearlescent, vaporwave, spectral and radiant palettes. Hue shifts can be slow, rapid, smooth or stepped. A few presets use a fixed color.
- Each preset can use sine, triangle, square, sample and hold, smoothed random motion, binary steps, jitter or pulses. Most compositions drift, breathe or gently zoom.
- The app adjusts automatically to portrait and landscape. Sound drives motion, light, distortion and impacts. Transients trigger zooms, flashes, time jumps and tearing. Vocals and leads drive sweeps and ripples. In silence, the image stays still and very dark.

### Audio response

- Choose a microphone, an audio file, a shared desktop tab or screen, or Android system audio. The engine analyzes 512 samples at a time for bass, mids, treble, level, drum transients, vocal or lead presence, spectral pitch and peaks.
- The microphone tracks intensity and pitch. Adjust its adaptive gate from −72 to −24 dB. Hysteresis, hold and automatic release follow signal stability to preserve sustained notes and close the gate during pauses.
- Gentle upward compression steadies voices and instruments. A parallel dry path preserves attacks, pitch changes and transients.
- File and system audio use the original dynamics. Relative normalization and a peak expander reveal changes in dense masters while preserving their dynamic range.
- `SENSITIVITY`, `IMPACTS` and `VOICE / LEAD` range from almost silent to well above neutral. `DENSITY` ranges from 0.15× to 1.65× and also affects overlays and secondary details.
- `RELEASE` controls how quickly motion and light settle after a sound, from 40 to 800 ms. The 160 ms default keeps musical stops crisp. The microphone gate adapts its hold time to this setting.
- In microphone mode, the dominant pitch from 50 Hz to 10 kHz maps logarithmically to shape and zoom, feedback distortion or color and iridescence, depending on the seed. Signal dynamics control velocity and impact independently.
- On Android 10 and later, native microphone capture uses `VOICE_PERFORMANCE`. It reads 128 samples at a time and produces analysis frames about every 14 ms. Precomputed FFT windows and reusable buffers reduce allocation and audio processing overhead.
- Android system audio capture uses 256-sample blocks and a sliding FFT for visual updates up to 47 Hz.

### Camera, images and projection

- The rear camera supplies 640 × 480 video at 24–30 fps. Apply outlines, patterns, datamoshing, an oscilloscope or a simulated point cloud while keeping the active audio source. The engine uploads up to 24 frames per second to the GPU.
- Import one to eight images or symbols. The app converts them locally to continuous grayscale and preserves the original framing. Seeds use the images as a central motif, mirrored tiles, a kaleidoscope, a warped outline, a sequence of fades or a two-image overlay. The default motif is a procedural interference pattern.
- `SCREEN / PROJECTOR` opens Android casting and lists detected presentation displays. The Lenovo Tab M9 uses Wi-Fi Display for projection. Its USB-C 2.0 port lacks video output. On desktop, use a wired display, mirroring or an extended desktop. The screen stays awake during a performance.

### Rendering performance

- V19 groups all 66 visual families into three WebGL programs, down from twelve. Compatible GPUs compile secondary shaders in parallel while a lightweight family keeps the image moving. Other devices compile the remaining programs behind the launch screen so the next roll responds immediately.
- The engine caches WebGL uniform locations on first use. In `MAXIMUM` mode, sustained performance below 43 fps reduces rendering resolution by 12%. Full resolution returns after several seconds of smooth playback. `BALANCED` uses a fixed resolution.
- When WebGL restores its context after a display change, projection switch or Android memory pressure, the engine reloads automatically.
- The project uses Capacitor 7.6.8 and Vite 7.3.6 and includes a performance regression suite.

### Seventh Moon

- Select `CREDITS / SEVENTH MOON` to launch the easter egg. Each press generates a new seed and arranges the glowing sigil, the number 7, the moon, Cancer, the number 39, a pentacle and the signature “made with love by Arthur Lombard · 07/2026” on a seven-sided grid.
- The sigil uses a 2:3 Lissajous curve. Its six points replace the outer intersections at `(±A/2, ±A/√2)` and `(±A√3/2, 0)`. The frame, margins, Android icon, splash screen, PWA and easter egg share this symmetric design.

## Run on desktop

```powershell
npm install
npm run dev
```

Open the address Vite prints in the terminal. To install the app on Windows, choose **Install this app** in Edge or Chrome.

For offline use, run the production build and open the preview address while online. Allow the first load to finish before going offline.

```powershell
npm run build
npm run preview
```

## Build the Android APK

You need Android Studio, the Android SDK and JDK 21. The repository includes the Android project.

```powershell
npm install
npm run android:sync
npm run android:open
```

In Android Studio, choose **Build > Generate App Bundles or APKs > Generate APKs**.

You can also [download the latest Android APK](https://github.com/marcmalade/GL1TCH3R/releases/latest/download/GL1TCH3R-Android.apk).

Android system audio uses `AudioPlaybackCapture` in a `MediaProjection` service. Android asks for permission each session and displays a notification while capture is active. GL1TCH3R respects each player’s capture policy and DRM restrictions. Apps such as Spotify and YouTube supply audio only when they allow capture.
