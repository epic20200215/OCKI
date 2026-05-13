# Cartoon Font Sources

Native app font files in this folder are sourced from official Google Fonts / googlefonts repositories only.

Files:

- `ZCOOLKuaiLe-Regular.ttf`
  Source: `https://github.com/googlefonts/zcool-kuaile`
  Raw: `https://raw.githubusercontent.com/googlefonts/zcool-kuaile/main/fonts/ttf/ZCOOLKuaiLe-Regular.ttf`
  License: `licenses/OFL-ZCOOLKuaiLe.txt`

- `ZCOOLQingKeHuangYou-Regular.ttf`
  Source: `https://github.com/google/fonts/tree/main/ofl/zcoolqingkehuangyou`
  Raw: `https://raw.githubusercontent.com/google/fonts/main/ofl/zcoolqingkehuangyou/ZCOOLQingKeHuangYou-Regular.ttf`
  License: `licenses/OFL-ZCOOLQingKeHuangYou.txt`

- `MaShanZheng-Regular.ttf`
  Source: `https://github.com/google/fonts/tree/main/ofl/mashanzheng`
  Raw: `https://raw.githubusercontent.com/google/fonts/main/ofl/mashanzheng/MaShanZheng-Regular.ttf`
  License: `licenses/OFL-MaShanZheng.txt`

Typography mapping:

- `cartoon` -> `ZCOOLKuaiLe-Regular`
- `title` -> `ZCOOLQingKeHuangYou-Regular`
- `story` -> `MaShanZheng-Regular`
- `body` -> current system/default body font

Notes:

- Web uses `@fontsource` and keeps the Google Fonts family names.
- Native uses local `ttf` assets loaded via `expo-font`.
- ZCOOL licensing has had historical discussion in the Google Fonts issue tracker, so this project keeps the official source URLs and OFL text files alongside the assets.
