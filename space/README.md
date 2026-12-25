# Rocket Launch

A dark starfield, colorful rocket and moon mission for the **Xiaomi Smart
Band 10 Pro** (336 x 480). The face displays the time, date, battery and steps.

<img src="screenshots/rocket-launch.png" width="220" alt="Rocket Launch watch face with time, date, battery, steps and a rocket">
<img src="screenshots/moon-mission.png" width="220" alt="Moon mission game with a rocket dodging space junk">
<img src="screenshots/moon-landing.png" width="220" alt="The lunar surface seen from the landed rocket">
<img src="screenshots/rocket-wreck.png" width="220" alt="A broken rocket floating in space">

Screenshots are simulated using sample data; they are not device photographs.
An earlier version's controls and saved high score were tested on a Band 10 Pro
running firmware 3.201.026. The updated mission and the dim, time-only
always-on display have not been confirmed on the physical band. Behavior may
vary by firmware.

## Download and play

Download [`rocket-launch.face`](dist/rocket-launch.face) with GitHub's
download button and follow the [iPhone installation guide](../README.md#install-using-an-iphone).

Tap **Play Moon Mission** to open the game. Tap the left or right side of the
play area to move between three lanes and avoid asteroids and space junk. You
have three lives; reach the growing moon after about 30 seconds to win. Each
obstacle dodged earns 10 points, and reaching the moon earns 100 more. The
obstacles appear more frequently as you approach the moon. A brief **HIT!**
indicator appears when you lose a life and remain in play. A successful
landing shows the lunar surface through the cockpit; losing all three lives
leaves the damaged rocket floating in space. The best score is saved on the
band; a message appears if it cannot be saved.

Use **Home** to return to the clock, or **Retry** after a win or loss. The game
pauses while the screen sleeps. Long-press the top of the game screen, outside
**Home**, to switch to another face.

## Build on Linux

You need Git, Python with `venv`, Node.js 24+ and npm. The following commands,
run from the repository root, use the MIT-licensed packaging workflow from
[LESS 01](https://github.com/eltipografico/less-01-watchface), pinned to a
specific commit:

```sh
git clone https://github.com/eltipografico/less-01-watchface.git ../less-01-watchface-tools
git -C ../less-01-watchface-tools checkout 003464dcb0368f38b30dee2093c5e7ab21489d61
(cd ../less-01-watchface-tools && bash setup.sh)
../less-01-watchface-tools/.venv/bin/python space/generate_assets.py
node ../less-01-watchface-tools/tools/face-calib/pack.mts space
cp space/dist/rocket-launch.bin space/dist/rocket-launch.face
```

The generator creates original artwork, ambient digits and a package preview.
It uses DejaVu Sans for the preview and ambient digits if available, otherwise
Pillow's default font. The actual screenshots above were captured from the
packaged face in Band Face Viewer, which uses simulated device data.

## Source and checks

- `script/main.lua`: face and game logic.
- `generate_assets.py`: original space artwork and generated assets.
- `layout.json` and `manifest.json`: packaging configuration.
- `test.cjs`: focused gameplay and data-subscription checks.

To run the checks, obtain
[Band Face Viewer](https://github.com/hassan-xsf/band-face-viewer) and pass its
bundled Lua runtime to the test:

```sh
node space/test.cjs /path/to/band-face-viewer/fengari-web.js
```

The simulator does not reproduce every firmware behavior. After building,
install the face on the target band and check the metrics, game, face
switching and always-on display.
