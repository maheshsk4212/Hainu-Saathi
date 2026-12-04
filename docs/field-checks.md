# Field checks (phase 5)

## Sunlight contrast

Measured with the WCAG formula (`tailwind.config.ts` tokens). Body text needs 4.5:1; for bright sun we aim for 7:1+.

| Text on its background | Light | Dark | Sunlight |
| ---------------------- | ----: | ---: | -------: |
| Main text              |  17.4 | 14.2 |     21.0 |
| Muted text             |   6.2 |  8.1 |     13.8 |
| Green text             |   7.9 |  9.0 |     12.7 |
| Red (danger) text      |   6.6 |  7.2 |      9.8 |
| Orange (warning) text  |   6.1 |  9.4 |      9.1 |
| Button text on green   |   7.9 |  7.9 |     12.7 |
| Field outlines         |   4.1 |  5.0 |     21.0 |

- **Sunlight theme** (Settings → Theme → Sunlight): black on white, darker greens, medium-weight text, thicker
  outlines. Use it outdoors; the light theme is fine in the shed.
- To check on a phone: set brightness to 50 %, stand in direct sun at midday, and read Today, a remedy and the TMR
  result. Note anything hard to read in the field-test log (Settings → Field-test notes).

## One-hand reach (phone held in the right hand, thumb only)

Easy zone = bottom half and middle; hard zone = top corners.

| Action                     | Where                           | Reach                                  |
| -------------------------- | ------------------------------- | -------------------------------------- |
| Switch section             | Bottom tabs                     | Easy                                   |
| Tick a task                | Today, checkbox on the left     | Easy (48 px, full card height)         |
| Record heat/calving/milk   | Today → Record buttons (middle) | Easy                                   |
| Save an animal or a record | Save bar pinned above the tabs  | Easy (was at the end of a long form)   |
| Add an animal              | Herd → round Add button         | Easy (was top-right)                   |
| Number inputs              | Big − / + buttons               | Easy                                   |
| Call vet / 1962            | Help tab → call buttons on top  | Easy (one tap on Help, then top card)  |
| Emergency button           | Header, top-right               | Hard – kept there so it is always seen |
| Back                       | Header top-left, or phone back  | Use the phone's back gesture/button    |
| Edit animal (pencil)       | Animal page, top-right          | Hard – rare action, left as is         |

Left-handed use mirrors the hard zone to the top-left (Back); the phone's back gesture covers it.
