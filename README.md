# Space watch face

This project is in an early compatibility-test stage for the Xiaomi Smart Band
10 Pro (336 x 480). `prototype/` contains a test face, not the finished space
design or rocket game. It displays the time and a tap counter so the package
and touch handling can be checked on the band.

## Build the test face on Linux

The test uses the MIT-licensed packer and dependencies from
[LESS 01](https://github.com/eltipografico/less-01-watchface); no artwork from
that project is included. These commands require Git, Python with `venv`,
Node.js 24+ and npm. Run them from this repository:

```sh
git clone https://github.com/eltipografico/less-01-watchface.git ../less-01-watchface-tools
git -C ../less-01-watchface-tools checkout 003464dcb0368f38b30dee2093c5e7ab21489d61
(cd ../less-01-watchface-tools && bash setup.sh)
../less-01-watchface-tools/.venv/bin/python prototype/generate_preview.py
node ../less-01-watchface-tools/tools/face-calib/pack.mts prototype
cp prototype/dist/space-test.bin prototype/dist/space-test.face
```

Transfer `prototype/dist/space-test.face` to the iPhone's Files app and import
it in Band Faces. Check the displayed time, tap the button, and long-press an
empty part of the face to return to the face selector. This is an experimental
package; its behavior on a physical band has not yet been verified.