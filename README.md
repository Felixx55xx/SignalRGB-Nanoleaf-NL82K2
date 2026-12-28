# Nanoleaf NL82K2 for SignalRGB

An unofficial Windows plugin for the Nanoleaf PC Screen Mirror USB lightstrip. It maps SignalRGB effects around the edges of your monitor. The only file you need to install is [Nanoleaf_v06.js](./Nanoleaf_v06.js).

## Install

1. On GitHub, choose **Code → Download ZIP** and extract it. If you already have the ZIP, just extract it.
2. Turn the strip on and set brightness above zero. Exit any other app controlling the strip, then quit SignalRGB from the system tray.
3. In the Windows account that runs SignalRGB, open **Documents → WhirlwindFX → Plugins**. Create the Plugins folder if needed. If Documents is redirected to OneDrive, use the Documents folder shown in File Explorer. See [SignalRGB file locations](https://docs.signalrgb.com/guides/installation-setup/file-locations/).
4. Move older custom plugins for this strip outside the Plugins folder as a backup. Copy **Nanoleaf_v06.js** directly into Plugins.
5. Start SignalRGB and look for **Nanoleaf PC Screen Mirror USB v0.6** in Devices. Place the strip over your monitor area in Layouts.

## Align the lights

Face the screen and trace the strip from the controller end. Set **First LED** to the starting corner and **Strip direction** to the direction the strip runs. The defaults are bottom left and clockwise. Try a moving effect to check alignment. If the light moves backwards, reverse the direction. If it starts on the wrong edge, change the corner.

## Compatibility and troubleshooting

This build targets USB HID ID `37FA:8202` and checks for model `NL82K2`. It accepts reported counts of 51, 70 or 75 but always sends **70 zones**. The output does not automatically resize to match a cut strip. Other Nanoleaf models are unverified.

- **Stuck on blue or no response?** Check USB, power and brightness. Quit other RGB controllers, then restart SignalRGB. Look for `[NL82K2]` in the device log.
- **First 70-zone frame acknowledged** means the controller replied to the first color frame. Check the actual colors on the strip too.
- **Stopped** means initialization or a frame failed. Correct the issue and restart SignalRGB. If reporting a problem, include the model, reported count, SignalRGB version and relevant log lines. Remove personal information first.
- **To uninstall**, quit SignalRGB, remove Nanoleaf_v06.js, restore your previous plugin if needed and restart SignalRGB.

## Version history

**v0.6.0** — 70 zones around a 30 × 18 canvas, adjustable starting corner and direction, GRB output and four USB reports per frame. Updates are capped at 20 frames per second.

Community project. Unaffiliated with Nanoleaf or SignalRGB.
