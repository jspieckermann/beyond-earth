# Pictures of Modul E: sources, licences, credits

Checked on 1 Dec 2026. Every file under `public/unseen/img/` is built from these sources by `scripts/build-unseen-assets.mjs`. The originals are downloaded once into `.asset-cache/` (git-ignored).

All five views are cut to the same part of the sky, in galactic plate carrée: longitude +90° (left) to −90° (right), latitude +60° (top) to −60° (bottom), centre at the middle, 3 : 2.

| Picture | Source (original) | Projection in | Licence | Credit line shown | Notes |
| --- | --- | --- | --- | --- | --- |
| Sichtbar (`sichtbar-*.webp`) | NOIRLab AllSky-18 "Gaia Visible Light All Sky", https://noirlab.edu/public/images/AllSky-18_Optical330-1100nm-Gaia-DR3-StarMap/ | plate carrée, 360° × 180°, 10000 × 5000, l = 0 in the middle | CC BY-SA 3.0 IGO | ESA/Gaia/DPAC · Acknowledgement: A. Moitinho · CC BY-SA 3.0 IGO | NOIRLab states the Gaia licence on the image itself. Share-alike: the cut WebP files stay under CC BY-SA 3.0 IGO. |
| Nahes Infrarot (`nah-ir-*.webp`) | NOIRLab AllSky-14 "2MASS Infrared All Sky", https://noirlab.edu/public/images/AllSky-14_IR2μm-2mass/ | plate carrée, 360° × 180°, 10000 × 5000 | CC BY 4.0 (NOIRLab usage terms: credit clear and visible) | 2MASS/J. Carpenter/T. H. Jarrett/R. Hurt/FLWO/CTIO · CC BY 4.0 | |
| Fernes Infrarot (`fern-ir-*.webp`) | IRIS 100 µm (Miville-Deschênes & Lagache 2005, reprocessed IRAS), rendered by NASA SkyView, https://skyview.gsfc.nasa.gov (survey "IRIS 100") | rendered as plate carrée, galactic, centre 0/0, 180° × 120° | public ("Copyright: Public" on the SkyView survey page) | IRAS: NASA/JPL-IPAC · IRIS: CITA/IAS · via NASA SkyView | Grey data, coloured by the script (translated colours). A real data gap (black stripe) lies in the lower-left corner. |
| Radio (`radio-*.webp`) | Haslam et al. 1982, 408 MHz all-sky survey, rendered by NASA SkyView (survey "408MHz") | rendered as plate carrée, galactic, centre 0/0, 180° × 120° | Max-Planck-Institut für Radioastronomie: "permission for educational and private non-commercial use granted without further request" | 408 MHz: Haslam et al. / MPIfR · via NASA SkyView · nicht-kommerzielle Bildungsnutzung | Not an open licence; fits this free, non-commercial app. A commercial use would need another radio map. Grey data, coloured by the script. |
| Gamma (`gamma-*.webp`) | "Fermi all-sky survey, 1-10 GeV, revealing Fermi Bubbles", https://commons.wikimedia.org/wiki/File:Fermi_all-sky_survey,_1-10_GeV,_revealing_Fermi_Bubbles.jpg | Hammer-Aitoff, ellipse filling 3325 px width | public domain (NASA) | NASA/DOE/Fermi LAT/D. Finkbeiner et al. · gemeinfrei | Reprojected by the script. Mollweide was tried as well and showed edge artefacts; Hammer-Aitoff fits. The bubbles are clearly visible above and below the centre. |

Dropped on 2 Dec 2026 together with „Der Weg ins Zentrum“: the infrared centre (Spitzer, `zentrum-ir-*.webp`, public domain) and the reuse of Modul A's EHT image.

**Rejected candidates**
- NOIRLab AllSky-01 (HI4PI, 21 cm): shows the gas but no bright centre. The radio view now shows the 408 MHz continuum instead, and its texts were changed after asking (1 Dec 2026).
- NOIRLab AllSky-16 (Fermi counts): the bubbles are hardly visible.
- "IRAS all-sky infrared survey" (Commons): an oval projection dominated by zodiacal light.
- SkyView "Planck 857" and "AKARI WIDE-L": SkyView returned error images.

**Check by eye after building** (task 1.2): in all five views the galactic plane runs through the middle row, the galactic centre sits at the middle, and the Magellanic Clouds (visible, near IR, far IR) lie at the lower right.
