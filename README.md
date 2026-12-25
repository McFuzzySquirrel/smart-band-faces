# Rocket Launch

A space-themed watch face for the Xiaomi Smart Band 10 Pro (336 x 480). It
shows the time, date, battery and steps, with a rocket-launch timing game.
Tap the game panel to launch, then tap again as the marker crosses the gold
zone. A score of 100 is perfect; tap again to play another round.

The preliminary tap-test face was installed and checked on a Band 10 Pro with
firmware 3.201.026. The final Rocket Launch package still needs a physical-band
check; the simulator cannot guarantee device behavior. A dim time-only
always-on display is included, but also needs to be checked on the band.

## Install from an iPhone

1. Download [`rocket-launch.face`](space/dist/rocket-launch.face) from GitHub
   using the download button and save it to Files.
2. Import the file into Band Faces and transfer it as you did the test face.
   Keep Mi Fitness paired; do not unpair or reset the band.
3. Check the time, date, battery and steps, then play the game. Long-press an
   empty part of the face to return to the face selector.

This uses a third-party app. Keep your pairing key, account details and device
data private. If the face does not work, switch back to another face.

## Build on Linux

The face uses the MIT-licensed packer and dependencies from
[LESS 01](https://github.com/eltipografico/less-01-watchface); no artwork from
that project is included. These commands require Git, Python with `venv`,
Node.js 24+ and npm. Run them from this repository:

```sh
git clone https://github.com/eltipografico/less-01-watchface.git ../less-01-watchface-tools
git -C ../less-01-watchface-tools checkout 003464dcb0368f38b30dee2093c5e7ab21489d61
(cd ../less-01-watchface-tools && bash setup.sh)
../less-01-watchface-tools/.venv/bin/python space/generate_assets.py
node ../less-01-watchface-tools/tools/face-calib/pack.mts space
cp space/dist/rocket-launch.bin space/dist/rocket-launch.face
```

The artwork is generated from `space/generate_assets.py`; the watch-face and
game logic are in `space/script/main.lua`. `prototype/` contains the separate
compatibility-test face.

To run focused logic checks, obtain
[Band Face Viewer](https://github.com/hassan-xsf/band-face-viewer) and pass its
bundled Lua runtime to the test:

```sh
node space/test.cjs /path/to/band-face-viewer/fengari-web.js
```
