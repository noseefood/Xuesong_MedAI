# Verasonics Channel Switching

How do 64 channels receive echoes from 128 elements?

On the L11-5gH probe, `128RyLns` makes two acquisitions per scan line, reading the left half of the array first and the right half second. `WideBeam` reads only the 64 elements currently connected, so it needs one acquisition per position.

The table uses the defaults in Vantage NXT 2.3.2-p2. Two events that share a `TX` still count as two acquisitions.

| Script | Transmit elements | Receive elements | Acquisitions |
|---|---|---|---|
| `128RyLns` | 32, focused | 64 + 64 | 2 per line |
| `WideBeam` | 32, weakly focused | 64 | 1 per position |
| `AcquireRF` | 128, driven in pairs | 64 + 64 | 2 per frame |
| `Flash`, `FlashAngles` | 64, plane wave | 42 + 44 + 42 | 3 per angle |

## From probe elements to system channels

The L11-5gH has 128 elements. The Vantage NXT 64 has only 64 independent transmit/receive channels. The UTA-408-GE-MUX adapter uses a high-voltage switch matrix (HVMux) to change which elements connect to which channels. Three lines near the top of the script set up this mapping.

```matlab
Trans.name = 'L11-5gH';
Trans = computeTrans(Trans);
Trans = computeUTA408GEMux64(Trans);
```

`computeTrans` looks up the probe geometry and frequency. `computeUTA408GEMux64` then adds the switch map. The L11-5gH shares its geometry and frequency settings with the directly connected L11-5v. Here, `gH` denotes a GE connector with HVMux switching.

| Probe | Elements | Frequency | Array |
|---|---|---|---|
| L11-5gH | 128 | 7.6 MHz | Linear |
| C5-2gH | 128 | 3.3 MHz | Convex |
| P4-2gH | 96 | 3.15 MHz | Phased, with a virtual apex |

The C5-2gH and P4-2gH examples in the same directory use the same switching scheme. Check each probe’s script for the element indices, window widths, and timing constants.

It’s easy to confuse **which elements are connected** with **which elements transmit**. For example, `TX.aperture` can select a 64-element window while `TX.Apod` assigns nonzero weights only to the middle 32 elements. To see which elements the system reads on receive, check `Receive.aperture` and `Receive.Apod` for the same event.

## Line-by-line focusing and wide beams

### 128RyLns at line 64

Take line 64, near the center of the array. The script moves a 64-element window into position around the line and selects a transmit subaperture within it. By default, `P.numTx = 32` and the focus lies 100 wavelengths from the array, within the imaging range.

Farther down the script, two consecutive events have the same `tx` index.

```matlab
Event(n).tx   = (j+1)/2;
Event(n+1).tx = (j+1)/2;

Receive(k+j).Apod(1:64)      = 1.0;
Receive(k+j).aperture        = Paper(1);
Receive(k+j+1).Apod(65:128)  = 1.0;
Receive(k+j+1).aperture      = Paper(96);
```

The system fires twice along the same line with the same focusing delays. It receives on elements 1–64 the first time and 65–128 the second. The transmit subaperture moves with the next scan line, and the two receive windows stay fixed.

During reconstruction, `ReconInfo` uses `accumIQ_replaceIntensity` to sum the beamformed IQ data from the two acquisitions coherently. As long as the echoes remain coherent between acquisitions, both halves of the array contribute to the same scan line. A complete scan of 128 lines uses 128 transmit positions and 256 acquisitions.

### How the receive aperture changes with depth

The `_64` suffix in the script name corresponds to the hardware setting `Resource.Parameters.numRcvChannels`. It limits how many echo signals the system can digitize independently at once. After two acquisitions capture all 128 signals, reconstruction determines which ones contribute to each pixel.

Consider delay-and-sum beamforming. For each pixel, the beamformer aligns the echoes using the travel time from that pixel to each element, then applies weights and sums the signals. The delays change with depth. This is dynamic receive focusing. Transmit delays are set before the pulse goes out and remain fixed as echoes return from different depths.

A dynamic receive aperture usually widens with depth to maintain a target F-number. Apodization suppresses sidelobes. At shallow depths, only a small central section of the array may contribute to the sum even when all 128 signals are available.

Take the default imaging depth of about 38.9 mm for the L11-5gH. The element pitch is 0.3 mm. Measuring aperture width from the center of the first element to the center of the last gives 63 intervals across 64 elements.

| Available elements | Aperture width | F-number at 38.9 mm, full aperture |
|---|---|---|
| 64 | 63 × 0.3 = 18.9 mm | 38.9 / 18.9 ≈ 2.06 |
| 128 | 127 × 0.3 = 38.1 mm | 38.9 / 38.1 ≈ 1.02 |

A single 64-element window is too narrow for a receive F-number near 1 at this depth. If all the elements needed for a particular pixel already fall inside the current window, acquiring the other half leaves the sum for that pixel unchanged.

To adjust the transmit aperture, start with the F-number slider and `P.numTx`. The transmit subaperture here can use up to 64 independent channels.

### How much does one WideBeam transmission cover?

`WideBeam` receives on the same 64-element window it selected for transmission. The `Receive` index is omitted below.

```matlab
Receive(...).Apod = Papod(j,:);
```

About 32 elements transmit, with weights from a Kaiser window. The focus is at `3 * P.endDepth`, or 576 wavelengths by default. The beam converges very little over the imaging range, which extends only to 192 wavelengths. On receive, all 64 elements in the window are available for dynamic focusing.

`PData.Region` shows how a wider beam cuts the number of transmissions. At each transmit position, `128RyLns` reconstructs a strip one element pitch wide. `WideBeam` reconstructs a strip `numTx - 12` pitches wide, or 20 × 0.3 mm ≈ 6 mm by default. Adjacent strips overlap, and 48 transmit positions cover the field of view. One acquisition per position gives 48 acquisitions per frame.

## Two ways to connect the array for plane-wave imaging

### How AcquireRF drives 128 elements

```matlab
TX.Apod = ones(1,Trans.numelements);
TX.aperture = Paper(1);
```

`Paper(1)` corresponds to `computeMuxAperture(ones(1,128), Trans)`. The script describes this as “each transmitter connecting to two elements”. Each of the 64 transmit channels drives a pair of elements, so one transmission covers the full array.

Both elements on a channel share the same transmit delay. In `AcquireRF`, `Steer = [0,0]` gives a broadside plane wave with zero relative delay across the array, so this pairing works. Keeping the elements in parallel on receive would record only the sum of their echoes. The script therefore makes two acquisitions with the same transmit aperture, reading elements 1–64 and 65–128 in turn.

### Delay differences when steering

Chapter 14 of the *Sequence Programming Manual* describes the wiring for `Trans.HVMux.type = 'perEL'`. Each element has its own switch, so a channel can connect to multiple elements. In one example, a channel can switch between two elements 64 pitches apart.

> Since the MUX wiring... allows a channel to be connected to either element n or n+64...

The two receive windows in `AcquireRF` are also offset by 64 elements. That fits a wiring scheme in which channel `k` connects to elements `k` and `k+64`. The window boundaries alone cannot confirm the individual pairings. To check the actual map, call `computeUTA408GEMux64` and inspect the resulting `Trans.HVMux`.

With that pairing, the elements would be 64 × 0.3 mm = 19.2 mm apart. The steering delay for a plane wave varies with lateral position according to `delay(x) = x · sin θ / c`. At a sound speed of 1.54 mm/μs and a steering angle of 15°, the required delays differ by `19.2 × sin(15°) / 1.54 ≈ 3.23 μs`. A single transmit channel cannot supply both delays at once.

### The three windows in Flash and FlashAngles

Both scripts connect each of the 64 channels to one element. The window shifts 32 elements to the right at each step, so adjacent transmit windows overlap by half. All 64 elements in the window fire, each with its own steering delay.

```matlab
Papod = [ones(1,64) zeros(1,64); ...
         zeros(1,32) ones(1,64) zeros(1,32); ...
         zeros(1,64) ones(1,64)];
```

| Acquisition | Transmit range | Receive range used | Receive elements |
|---|---|---|---|
| 1 | 1–64 | 1–42 | 42 |
| 2 | 33–96 | 43–86 | 44 |
| 3 | 65–128 | 87–128 | 42 |

Elements 42 and 43 illustrate why the windows overlap. Both transmit windows cover both elements. Splitting the receive data here puts the boundary inside both transmit windows, away from their edges. The three receive segments have no overlap and cover exactly 42 + 44 + 42 = 128 elements.

`Flash` sets `TX.focus = 0` and makes three acquisitions at one angle. `FlashAngles` repeats the three windows for each steering angle. With `na` angles, that gives `3 × na` acquisitions.

### What the scripts mean by “synthetic aperture”

In this directory, “2-1” and “3-1” tell you how many switching configurations it takes to collect data for one aperture. Line-by-line scans still use focused transmissions, and plane-wave scans still transmit plane waves. Even when `128RyLns` uses `accumIQ` for coherent summation, the two pulses share the same transmit position and delays.

In a common form of synthetic aperture imaging (SAI/SAFT), a single element or small subaperture emits diverging waves from different positions. Coherently combining the transmit–receive data allows both transmit and receive focusing at each pixel. Each pulse spreads its energy over a wide area, and a scan typically takes many transmissions. The SDK has separate examples for diverging waves and virtual sources.

On a system with enough independent channels to connect this probe directly, such as a 256-channel system, `AcquireRF` could read all 128 elements in one acquisition. `128RyLns` would need one acquisition per line. A full-aperture plane wave could cover the array in one transmission per angle. `WideBeam` already uses only the 64 channels in its window, so with the same aperture settings it would still acquire once per position.

## From pulse intervals to frame rate

### Where does 121 μs come from?

The `timeToNextAcq` timer starts at the onset of a transmission. The next pulse can fire only after the timer expires. The time between the starts of two successive pulses is the pulse repetition interval (PRI). Its reciprocal is the pulse repetition frequency (PRF). The actual interval can be longer if processing falls behind or a TPC switch is still in progress. According to page 58 of the manual, the system issues a warning and continues running. Timing jitter matters particularly in Doppler sequences that rely on phase differences.

The L11-5gH example sets the interval with this line.

```matlab
TTNA = round(2*384*(1/Trans.frequency)) + 20;
```

`Trans.frequency` is in MHz. For a one-way distance of 384 wavelengths, the round-trip time is `2 × 384 / 7.6 ≈ 101.05 μs`. Rounding to the nearest microsecond and allowing another 20 μs for HVMux switching and other overhead gives 121 μs.

Converting to millimeters makes the margin easier to see. With a sound speed of 1540 m/s, the wavelength follows from `λ (mm) = c (m/s) / f (MHz) / 1000`. For the L11-5gH, one wavelength is about 0.2026 mm, so 384 wavelengths span about 77.8 mm. Working back from this depth gives a round-trip time of `2 × 77.8 / 1.54 ≈ 101 μs`.

By default, `128RyLns` and `Flash` image to just 192 wavelengths, about 38.9 mm. The 3.15 MHz P4-2gH example also uses the constant 384. Here, 384 represents the depth the script allows for when timing the round trip. Moving the depth slider calls `RangeChangeCallback`, which updates `PData` and TGC but leaves `TTNA` unchanged.

### The 20 ms frame period in FlashAngles

With `na = 7`, a frame has 21 acquisitions. From pulse 1 to pulse 21, there are only 20 intervals. This line sets the remaining interval from the last transmission to the start of the next frame.

```matlab
SeqControl(3).argument = 20000 - (3*na - 1)*TTNA;
```

The first 20 intervals take `20 × 121 = 2420 μs`, leaving `20000 - 2420 = 17580 μs` between the last pulse and the next frame. As long as all acquisitions and switching fit into 20 ms, the target frame rate stays at 50 fps. Using fewer steering angles adds the time saved to the final interval.

`frameRateFactor` controls how many frames the system acquires before returning control to MATLAB. To find the hardware trigger period, follow the references in `Event` to the corresponding `SeqControl` entries.

| Sequence | Acquisitions per frame | Target period | Target frame rate |
|---|---|---|---|
| `AcquireRF` | 2 | 10 ms | 100 fps, RF data |
| `Flash` | 3 | 20 ms | 50 fps |
| `FlashAngles`, 7 angles | 21 | 20 ms | 50 fps |
| `WideBeam` | 48 | 20 ms | 50 fps |
| `128RyLns` | 128 × 2 = 256 | 50 ms | 20 fps |

These are acquisition targets. The frame rate on screen also depends on the speed of `Recon`, `Process`, and the display. Both plane-wave scripts target 50 fps, but `Flash` processes just 3 acquisitions per frame. With 7 angles, `FlashAngles` processes 21 and performs coherent compounding. Acquisition and processing can run asynchronously, but if processing takes more than 20 ms per frame on average, the display falls behind. `AcquireRF` has no real-time B-mode display.

### Acquisition time for one compounded frame

Assume a 121 μs interval between every pair of successive pulses, with no extra wait between frames. Each `Flash` frame takes `3 × 121 = 363 μs`, which gives about 2755 fps. This is an upper bound based on timing alone.

Coherent plane-wave compounding (Montaldo et al., 2009) combines data from multiple angles into a single frame. Under the same assumptions, each additional angle in this three-window sequence costs 363 μs.

| Angles `na` | Acquisition time per frame | Theoretical frame rate |
|---|---|---|
| 10 | 3.6 ms | ≈ 275 fps |
| 20 | 7.3 ms | ≈ 138 fps |
| 27 | 9.8 ms | ≈ 102 fps |
| 50 | 18.2 ms | ≈ 55 fps |

At 100 fps, each frame has just 10 ms. With 27 angles, acquisition alone takes about 9.8 ms. The original script still sets the frame period to 20 ms.

Sustaining that rate also depends on data transfer bandwidth, how quickly the CPU or GPU can sum IQ data coherently, and the duty cycles the high-voltage supply and transducer can tolerate. Prolonged operation at high PRF can cause supply voltage droop and overheat the drive electronics. In the shear-wave elastography example in Section 7.2.3 of the manual, the system acquires data at high speed for later offline processing.

## Three variants of WideBeam

The three examples in `High_Image_Quality` each use extra acquisitions for a different purpose.

- **WideBeamHI** transmits a pair of pulses of opposite polarity at each position. Summing the echoes cancels the linear fundamental component and preserves the second harmonic. This pulse inversion technique, used in tissue harmonic imaging (THI), helps reduce shallow linear reverberation and sidelobe clutter. It takes two acquisitions per position.
- **WideBeamSC** scans the same region from three angles and compounds the images spatially. Speckle is only partly correlated across angles, so averaging reduces it. An echo lost to specular reflection at one angle may be visible at another. The script has separate loops and `RcvBuffer` entries for the three angles. Adding angles requires changes to the loops and buffers. Changing `na` alone won’t do it.
- **WideBeamDoppler** inserts a series of repeated transmissions into the grayscale sequence to estimate blood flow. Count these acquisitions separately when working out the total per frame.

To check the steering settings, look at `TX.Steer`. `FlashAngles` and `FlashAnglesDoppler` use multiple angles for plane-wave compounding. `WideBeamSC` uses them for spatial compounding. The standard grayscale sequences in `128RyLns`, `WideBeam`, `WideBeamHI`, and `WideBeamDoppler` use `[0,0]`.

## How the two Doppler scripts schedule repeated pulses

For grayscale imaging, `WideBeamDoppler` and `FlashAnglesDoppler` use the wide-beam and multi-angle plane-wave sequences described above, respectively. For blood flow, first count how many times each position is sampled within a frame. Then check whether the sequence visits other positions between samples. The repeated acquisitions at one position form an ensemble.

| Doppler | `WideBeamDoppler` | `FlashAnglesDoppler` |
|---|---|---|
| Region of interest (ROI) | 4 narrow beams, each using 40 elements, cover separate parts of the ROI | One wide beam from a fixed 64-element window covers the ROI |
| Order | Cycle through 4 beams for 16 rounds | Sample the same beam 14 times in succession |
| Extra acquisitions per frame | 4 × 16 = 64 | 14 |
| ROI box | Drawn by an external function | No separate box |

With 4 interleaved beams, the firing order is 1, 2, 3, 4, 1, 2, 3, 4, and so on. Beam 1 fires again only after the other 3 have fired. To keep each beam at the specified PRF, the interval between consecutive system triggers must be `1 / (4 × PRF)`. When the per-beam PRF is low, interleaving lets the system scan other positions between samples.

### From IQ data to a color flow image

The Doppler shift is `Δf = 2 f₀ · (v/c) · cos θ`. Scattering from blood is typically 40–60 dB weaker than tissue echoes, making it hard to resolve this shift directly in the return from a single broadband pulse. These scripts estimate the shift from changes in echo phase across repeated acquisitions at the same position.

A typical ensemble contains 8–20 acquisitions. To avoid aliasing, the PRF for each beam should exceed twice the largest expected absolute Doppler shift. For interleaved scans, calculate this PRF from the interval between successive transmissions on the same beam.

The beamformer applies delay-and-sum to each acquisition independently and writes the resulting IQ data to one page of `InterBuffer`. Reading the IQ value at a fixed pixel across successive pages gives the slow-time samples for that pixel.

`Process.classname = 'Doppler'` handles the next steps. The example uses `wallFilter = 'regression'` to apply a quadratic regression wall filter that removes strong, low-frequency clutter from tissue motion. Estimation starts on page 3 to avoid the filter’s initial transient.

Velocity mode uses a Kasai-type autocorrelation estimator to find the mean phase difference between consecutive samples and convert it to a mean frequency shift. Power mode measures signal strength alone and discards flow direction.

| Estimator | Output | Display |
|---|---|---|
| `computeCFIFreqEst` | −128 to 127 (about −PRF/2 to +PRF/2) | `signedColor`, red and blue indicate direction |
| `computeCFIPowerEst` | 0 to 255 | `unsignedColor`, a single color scale indicates power |

`pwrThreshold` rejects low-power estimates susceptible to noise. `maxPower` excludes unusually strong signals that may come from tissue motion. The optional `postFilter` applies spatial smoothing. Once the results are in `ImageBuffer`, `classname = 'Image'` overlays them on the grayscale image.

## Scripts and manuals

All paths are relative to `VantageNXT-2.3.2-p2/`.

- `Example_Scripts/Biomedical/VantageNXT_64/UTA-408-GE-MUX/L11-5gH/` contains the example scripts discussed here.
- `Utilities/computeTrans.m` lists the probe parameters under `case 'L11-5gH'`.
- `Utilities/computeUTA408GEMux64.p` supplies the HVMux mapping.
- `Documentation/Vantage NXT Sequence Programming Manual.pdf` covers sequence control and asynchronous acquisition in Chapter 7. See Section 7.2.3 and the entry for `timeToNextAcq` on page 58. Chapter 14 covers HVMux and Chapter 22 covers Doppler processing.
- `Documentation/HelpText/Doppler.pdf` describes the Doppler processing parameters.
