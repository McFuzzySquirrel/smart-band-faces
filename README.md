# Smart Band Faces

A collection of custom watch faces. Each face has its own source, device
compatibility notes and instructions. These are independent community projects,
not official Xiaomi or Amazfit products.

## Faces

| Face | Device | Preview | Download |
| --- | --- | --- | --- |
| [Rocket Launch](space/README.md) | Xiaomi Smart Band 10 Pro | [Screenshot](space/screenshots/rocket-launch.png) | [rocket-launch.face](space/dist/rocket-launch.face) |
| [Rocket Launch (experimental)](bip6/README.md) | Amazfit Bip 6 | Not yet tested on device | [rocket-launch-bip6.zab](bip6/dist/rocket-launch-bip6.zab) |

Rocket Launch combines a starfield clock with a moon-bound obstacle game. The
screenshots are from a simulator with sample data, not photographs of a band.
An earlier Rocket Launch version was tested on a Band 10 Pro with firmware
3.201.026, including its controls and saved high score. The updated mission
has not yet been checked on the physical band.

## Install using an iPhone

For the experimental Bip 6 version, see its separate
[Zepp preview instructions](bip6/README.md#preview-with-an-iphone).

1. Pair the band with Mi Fitness, then install
   [Band Faces](https://apps.apple.com/app/band-faces/id6826762523).
2. On the face's GitHub download page, use the download button to save the
   `.face` file to Files on the iPhone. Sign in to GitHub if required.
3. Import the file into Band Faces and transfer it to the band. Check the
   individual face's instructions and compatible device before installing.

Band Faces is a third-party app and may require your band's authentication
key. Keep keys, account credentials and device data private. Do not unpair or
factory-reset the band just to install a face. If a face misbehaves, long-press
an empty area to switch back; otherwise use the face manager in your app.

## Repository layout

Each finished face lives in its own directory, with its source, build
instructions, screenshots and package. `prototype/` contains the separate
Band 10 Pro compatibility-test face. See [Rocket Launch](space/README.md) for
Linux build and testing instructions. `bip6/` contains the experimental
Amazfit port.

## Acknowledgements

- [LESS 01](https://github.com/eltipografico/less-01-watchface) provides the
  MIT-licensed Band 10 Pro packaging workflow used for Rocket Launch.
- [Band 10 Toolkit](https://github.com/utsabfdahal/band10-toolkit) provides
  the MIT-licensed watch-face compiler used by that workflow.
- [Band Face Pack](https://github.com/hassan-xsf/band-face-pack) provides
  device-specific Lua examples and documented Band 10 Pro compatibility.
- [Band Face Viewer](https://github.com/hassan-xsf/band-face-viewer) provides
  the simulator and Lua runtime used for previews and logic tests.
- [Band Faces](https://apps.apple.com/app/band-faces/id6826762523) provides
  the third-party iPhone installation route used for the compatibility test.
