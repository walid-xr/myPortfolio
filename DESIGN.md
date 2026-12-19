---
name: Walid Charoune
description: A bilingual portfolio for a developer based in Casablanca, with a digital Sahara landscape.
colors:
  ink: "#080808"
  paper: "#f5f5f5"
  copy: "#b6b6bc"
  soft: "#a1a1aa"
  line: "#262626"
  lime: "#a3ff12"
  lime-hover: "#c4ff68"
  error: "#ffa78e"
  chip: "#151515"
  chip-text: "#cccccc"
typography:
  display:
    fontFamily: "'Space Grotesk Variable', sans-serif"
    fontSize: "clamp(80px, min(8.4vw, 14svh), 168px)"
    fontWeight: 700
    lineHeight: 0.91
    letterSpacing: "-0.055em"
  headline:
    fontFamily: "'Space Grotesk Variable', sans-serif"
    fontSize: "clamp(52px, 5.65vw, 112px)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.065em"
  title:
    fontFamily: "'Space Grotesk Variable', sans-serif"
    fontSize: "clamp(27px, 2.6vw, 52px)"
    fontWeight: 600
    lineHeight: 1.13
    letterSpacing: "-0.048em"
  body:
    fontFamily: "'Manrope Variable', sans-serif"
    fontSize: "clamp(16px, 1.2vw, 23px)"
    fontWeight: 400
    lineHeight: 1.72
  action:
    fontFamily: "'Manrope Variable', sans-serif"
    fontSize: "clamp(14px, 1.03vw, 18px)"
    fontWeight: 700
  label:
    fontFamily: "'JetBrains Mono', monospace"
    fontSize: "clamp(11px, 0.82vw, 14px)"
    fontWeight: 400
    letterSpacing: "0.095em"
  chip:
    fontFamily: "'JetBrains Mono', monospace"
    fontSize: "12px"
    fontWeight: 400
rounded:
  chip: "5px"
  gallery: "8px"
  menu: "14px"
  preview: "16px"
  button: "50px"
  circle: "50%"
spacing:
  icon-gap: "14px"
  action-gap: "16px"
  form-gap: "28px"
  stack-gap: "36px"
  section: "clamp(80px, 9vw, 168px)"
  section-small: "68px"
components:
  button-primary:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.button}"
    height: "clamp(52px, 3.85vw, 64px)"
    padding: "0 clamp(22px, 1.95vw, 40px)"
  button-primary-hover:
    backgroundColor: "{colors.lime-hover}"
  button-outline:
    textColor: "{colors.paper}"
    typography: "{typography.action}"
    rounded: "{rounded.button}"
    height: "clamp(52px, 3.85vw, 64px)"
    padding: "0 clamp(22px, 1.95vw, 40px)"
  button-outline-hover:
    textColor: "{colors.lime}"
  cv-menu:
    rounded: "{rounded.button}"
    height: "43px"
    textColor: "{colors.paper}"
  navigation-current:
    textColor: "{colors.lime}"
    padding: "10px 0"
  technology:
    backgroundColor: "{colors.chip}"
    textColor: "{colors.chip-text}"
    rounded: "{rounded.chip}"
    typography: "{typography.chip}"
    padding: "6px 10px"
  field:
    textColor: "#ffffff"
    padding: "5px 0"
    width: "100%"
  field-error:
    textColor: "{colors.error}"
  gallery-control:
    backgroundColor: "#080808a6"
    textColor: "#ffffff"
    rounded: "{rounded.circle}"
    size: "36px"
  sound:
    typography: "{typography.label}"
    textColor: "#bcbcc2"
---

# Design System: Walid Charoune

## Overview

**Creative North Star: "The Sahara at night"**

A striped sun rises behind fine contours of sand. As the visitor scrolls, the grains gather into Walid’s initials. The name stays sharp against the dark side of the scene.

Below the dunes, the page gives its brightest areas to real project screens. Lime punctuation, fine rules and small navigation marks carry the opening scene into the quieter sections.

**Key Characteristics**

- A two-line name and a luminous horizon
- Flat sections with generous space between them
- Project screenshots framed by the devices they run on

## Colors

### Primary

**Lime** marks actions, the current selection, focus and the final dot in a heading. **Lime hover** lightens the filled button. Reserve **Error** for inline validation.

### Neutral

**Ink** fills the page. **Paper** carries headings, **Copy** carries paragraphs and **Soft** carries dates and coordinates. **Line** separates sections. **Chip** and **Chip text** pair on technology labels.

## Typography

Space Grotesk sets the name, headings and role. The name uses two tight lines. On phones it scales from 49px to 92px with a 0.95 line height. Project names sit between section headings and smaller titles.

Manrope sets prose and controls. Keep the opening paragraph short enough to fit a 27.2em measure on desktop. JetBrains Mono distinguishes time, location, sound controls and technology names.

## Layout

Center the page in an 87% frame capped at 1680px. Place the sun at 73.6% of the scene width and 42.7% of its height. Pair section headings with content in a 0.9fr / 1.1fr grid with an 8% gap. Alternate project previews and descriptions, giving the preview 1.45 times the text column’s width on large screens.

At 1100px the frame widens to 90%. At 1020px the skills orbit disappears. At 940px the navigation moves into a dialog. At 760px the content stacks with 36px gaps and previews come first. At 720px the frame becomes 88% wide and the dunes move below the introduction.

## Elevation & Depth

**The Device Rule.** Keep sections flat and use cast shadows to ground the devices in project previews.

The laptop casts a soft shadow (`5px 17px 22px #0005`). Two narrow edges and a broader shadow give the phone its thickness. After 40px of scrolling, the fixed header gains a translucent ink background and 12px of backdrop blur.

## Shapes

Use circular controls for gallery arrows, pill outlines for actions and small rounded rectangles for technology names. Round the preview background more than the screenshots inside the gallery. Straight, single-pixel rules divide rows and underline fields.

## Components

- **Navigation** pairs a lime link with a 5px dot for the current desktop section. A 2px progress line runs beneath the header. Keep language and CV controls visible when links collapse.
- **Actions** pair a filled primary button with an outlined download. On hover, the arrow moves 3px up and right. The compact CV control separates the download from its language menu.
- **Project previews** open in a modal. Keep the screen count between the two circular controls when multiple images are available.
- **Skills** underline the selected category. Selecting a named technology button or an icon in the interactive orbit updates the same description. The selected icon grows and turns lime. Keep the named buttons available when the orbit is hidden.
- **Services** show a minus sign and lime text when expanded. Small technology tags in service descriptions and project summaries are static.
- **Contact fields** keep labels above a transparent input with a minimum height of 44px. Show errors beneath each field. While sending, disable the submit button and reduce its opacity to 65%.
- **Scene controls** let visitors pause movement and opt into sound separately. With reduced motion or unavailable WebGL, the still panorama preserves the composition.

## Do's and Don'ts

### Do

- **Do** keep the 2px lime keyboard outline offset by 5px.
- **Do** check the two-line name and both actions in French and English at 360px.

### Don't

- **Don't** place bright terrain behind the introduction.
- **Don't** make project links or CV downloads depend on animation.
