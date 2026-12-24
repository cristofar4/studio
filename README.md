# Afters

A one-page site for a photo editing studio. You bring the before.

Afters is a placeholder name and a demo studio. The page is plain files once built, so any static host will serve it.

```sh
npm install
npm run dev      # work on it
npm run build    # finished site in dist/
npm run preview  # look at the finished site
```

On Vercel, import the repository. It detects Vite, so there is nothing to configure.

## What is on the page

| Section | What happens |
| --- | --- |
| Hero | The page is a raw grey photo that says BEFORE. Inside the frame it is finished and says AFTERS. Drag a corner or the whole frame, or press the camera to change the colour. Scrolling opens the frame to the full screen. |
| Edits | One cut-out stays put while five worlds are built around her: playing card, split tiles, wall of televisions, blurred crowd, clouds. |
| Work | A wheel of photos. Hold the button to see a rough "before". |
| Services | A 3D spiral of prints. The one for each service flies out to meet you. |
| Drafts | Scroll or drag sideways to tear up two drafts and reach the final. |
| Try it | A working editor: seven effects, a strength slider, your own photo, and a JPG download. Photos never leave the device. |
| Send | A brief built from a calendar, app icons and focus modes. It is copied or opened in email. |

## Change things

| To change | Edit |
| --- | --- |
| Email and WhatsApp | `site.config.js` |
| Words | `index.html`, plus the lists at the top of each file in `src/sections/` |
| Work on the wheel | `WORK` in `src/sections/work.js` and `public/img/w-<id>.webp` (1100 x 800) |
| Services | `SVC` in `src/sections/spiral.js` and `public/img/s-<id>.webp` (832 x 1092) |
| Hero colours | `LOOKS` in `src/sections/hero.js` |
| Editor effects | the shader in `src/sections/lab.js` |

## Before using it for a real business

1. Replace the photos with your own work. See [CREDITS.md](CREDITS.md).
2. Fill in `site.config.js`. Until then the email button opens a draft with no address, and WhatsApp is hidden.
3. Remove the demo note in the footer.

Visitors who ask their device for less motion get no idle movement or smooth scrolling. Everything can be reached by keyboard.
