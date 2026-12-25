# Rocket Launch for Amazfit Bip 6

This is an **experimental**, separate Zepp OS port of the
[Xiaomi Rocket Launch face](../space/README.md), adapted to the Bip 6's
390 x 450 display. It has not been tested on a Bip 6 or in the Zepp simulator.
The controls, high-score storage, always-on display and iPhone installation
must be checked on the actual device.

The face shows the time, date, battery and steps. Tap **Play Moon Mission**,
then tap the left and right sides to dodge obstacles for about 30 seconds.
The game has three lives, increasing difficulty, a growing moon, scoring and
a saved best score. A brief **HIT!** appears after a nonfatal collision.
The ending shows either the landed rocket's cockpit or a damaged rocket.

## Build on Linux

Install Node.js, npm, Python 3 and the Zepp OS Zeus CLI. From the repository
root, generate the artwork (which also generates the Xiaomi source artwork):

```sh
python3 -m venv bip6/.venv
bip6/.venv/bin/pip install pillow
npm install -g @zeppos/zeus-cli@1.10.3
bip6/.venv/bin/python bip6/generate_assets.py
cd bip6
zeus build -t "Amazfit Bip 6"
```

Zeus normally downloads its device definitions from Zepp. The experimental
package in [`dist/rocket-launch-bip6.zab`](dist/rocket-launch-bip6.zab) was
built using a locally reconstructed device entry because that download was
unavailable in the build environment. The build completing does not establish
device compatibility.

## Preview with an iPhone

This is a Zepp OS watch face, not a Xiaomi `.face` file. **Do not import it
with Band Faces.** A `.zab` download alone is not the documented iPhone
installation method.

1. Pair the Bip 6 with Zepp on the iPhone. In Zepp, open **Profile > Settings
   > About** and tap the Zepp icon seven times to enable Developer Mode.
2. From the `bip6` directory on Linux, run `zeus login`, then
   `zeus preview -t "Amazfit Bip 6"`. Zeus requires an Open Platform account
   and network access. Follow its prompts and keep credentials private.
3. In the Zepp app, open the paired device's **Developer Mode** and scan the
   preview QR code. Zepp's instructions require the same account in the app
   and the development tool.

These are Zepp's documented preview steps, not a verified installation of this
port. See the [Zeus CLI documentation](https://docs.zepp.com/docs/guides/tools/cli/)
and [Zepp App Developer Mode](https://docs.zepp.com/docs/guides/tools/zepp-app/).
Keep a working face available so you can switch back if necessary.

## Checks

Run `node bip6/test.cjs` from the repository root for mocked gameplay,
lifecycle and storage checks. These mocks are not a Zepp simulator and cannot
establish that the face works on a watch.
