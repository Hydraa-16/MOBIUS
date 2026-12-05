# Vehicle image sources

Representative photographs for the Tier A demonstration pair are bundled locally in `web/public/vehicles/` under open Creative Commons licences so they load reliably offline (`make demo`) and carry explicit attribution:

- `tata-nexon-2023-petrol.jpg` — “2023 Tata Nexon XZA+ front view” by Dairokkan9, licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). [Original file and author page](https://commons.wikimedia.org/wiki/File:2023_Tata_Nexon_XZA%2B_front_view.jpg).
- `tata-nexon-ev-2020.png` — “2020 Tata Nexon EV (India) front view” by Hindi DriveSpark, uploaded by Andra Febrian, licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). [Original file and author page](https://commons.wikimedia.org/wiki/File:2020_Tata_Nexon_EV_(India)_front_view.png).

## Public-site tiles (derivatives)

`nexon-petrol-tile.webp` and `nexon-ev-tile.webp` are adapted from the two files above so the pair reads as one set: both cropped to 16:9 (1200 × 675), saturation reduced to 72 % and contrast lowered slightly with ImageMagick (`-modulate 100,72,100 -brightness-contrast 3x-6`). The petrol tile is shared under CC BY-SA 4.0 and the EV tile under CC BY 3.0, with the credits above.

## Landing hero

`web/public/hero/car-park.jpg` is "An aerial view of a parking lot full of cars" by [Arjun Myanger](https://unsplash.com/@arjun_myanger), from [Unsplash](https://unsplash.com/photos/qLxdAoLB_co), used under the [Unsplash License](https://unsplash.com/license). Cropped to the right two-thirds and resized to 1600 px wide with ImageMagick; the page redraws it as a six-tone dither in the theme greens.
