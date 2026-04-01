# Photo Frame Assets

Place your frame PNG files here. Both must be **1080×1920px** with the same
photo hole position (measured from overlay.png):

  hole: top=33px, left=28px, width=1023px, height=1595px

## Frame files

| File        | Used when                              |
|-------------|----------------------------------------|
| frame1.png  | score > minCorrect  (winner frame 🏆)  |
| frame2.png  | score <= minCorrect (participation 📸) |

Both files currently contain a copy of overlay.png as placeholders.
Replace them with your own branded designs.

## Tips
- PNG format, RGBA (transparent photo hole) OR black photo hole (mix-blend-mode: lighten)
- Design at exactly 1080×1920px for pixel-perfect fit
- Keep the center rectangle clear for the camera feed
