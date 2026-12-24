# Microsoft Edge Add-ons logo

The 1:1 logo for the Edge Add-ons listing. Microsoft's [publishing
guide](https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension)
asks for an "extension logo" with a 1:1 aspect ratio, 300×300 recommended and
128×128 minimum, and states no colour-type restriction, so unlike the Chrome
graphics in `../promo/` this file keeps the transparency the product mark
actually has. It is uploaded per language on the Partner Center Details page,
not inside the extension package.

| File | Store slot | Size | Format |
| --- | --- | --- | --- |
| `logo-300.png` | Extension logo | 300×300 | 8-bit RGBA PNG (color type 6, transparent background) |

`logo-300.png` is a vector rasterisation of the shipped icon, not an upscale.
`extension/icons/icon128.png` is one flat `#2196f3` glyph on transparency — no
plate, no rounded corners, no second colour — and its alpha coverage fits a
single eight-point polygon plus a triangular counter to 0.004 RMSE at 128 px.
`../_mock/logo-300.html` carries that measured geometry on a 128-unit grid, so
the 300 px render re-rasterises the edges instead of stretching 128 px pixels.

## Regenerate

The template is committed, so changing the logo means editing the template and
re-rendering, never editing the PNG:

```bash
google-chrome --headless=new --disable-gpu --hide-scrollbars --no-first-run \
  --default-background-color=00000000 --window-size=300,300 \
  --screenshot="$PWD/store/logo/logo-300.png" \
  "file://$PWD/store/_mock/logo-300.html"
```

`--default-background-color=00000000` is what keeps the canvas transparent. On
Windows use `msedge`/`chrome.exe` with a `file:///C:/...` URL. Verify the result:

```bash
python -c "b=open('store/logo/logo-300.png','rb').read(); print(int.from_bytes(b[16:20],'big'), int.from_bytes(b[20:24],'big'), 'colorType', b[25])"
# -> 300 300 colorType 6
```

## Upload

In [Partner Center](https://partner.microsoft.com/dashboard/microsoftedge), open
the extension → **Store listings** → **Edit details** for a language, then set
**Extension logo** to `logo-300.png` and use **Duplicate this logo for all
languages** to reuse it across the other listings.
