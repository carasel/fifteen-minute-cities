# Tasks

## 1. Measure the effect

- [ ] 1.1 Ask the owner to approve the 162 MB OS Terrain 50 download, then add a height source to the builder that downloads it once, checks its checksum and reuses the copy; verify with tests that use a tiny made-up file, including a failed and a damaged download
- [ ] 1.2 Convert longitude and latitude to the British National Grid and interpolate heights; verify against published coordinate examples and known spot heights in Cardiff
- [ ] 1.3 Add optional `hills` and `timing` settings to travel profiles and a `heights` source to areas; verify that valid settings load, mistakes give clear messages and existing files still load
- [ ] 1.4 Apply slope to each piece of street and average the two directions when asked; verify level, uphill, downhill, average, capped and "going round is quicker" cases with made-up streets, and that a profile without hill settings gives exactly the same results as before
- [ ] 1.5 Take bridge and tunnel heights from their ends, joining adjoining pieces; verify with a made-up level bridge over a valley
- [ ] 1.6 Calculate Cardiff level, with the average and with the walk there, without publishing; verify by writing the share of streets that change by 1 and 2 minutes or more, the ten largest changes, how many scores move, and the Justin Close parks to `docs/validation.md`
- [ ] 1.7 Show the owner those results and stop; verify that their decision (average, walk there, or drop the change) is recorded in this file before group 2 starts

## 2. Publish hill-aware times

- [ ] 2.1 Record hills, timing and the height source with its date and credit in the dataset; verify that new datasets round-trip and that formats 1 and 2 without the fields still load
- [ ] 2.2 Stop a build that has no height source or lacks heights for more than 1% of the street network; verify each case leaves earlier results unchanged
- [ ] 2.3 Rebuild Cardiff; verify that all build checks pass, the visitor's download grows by less than 5%, and the earlier dated results remain
- [ ] 2.4 Compare 20 random walks and at least three steep streets with an independent source; verify the results and any differences are written in `docs/validation.md`

## 3. Explain it

- [ ] 3.1 Explain hills and averaging and credit Ordnance Survey in the page's method, with wording for datasets that ignore hills; verify both versions with tests and that all text is in the shared text file
- [ ] 3.2 Describe the hill settings and height source in `docs/changing-the-map.md` and the credit in `README.md`; verify by turning hills off and on again using only those instructions

## 4. Whole-site check

- [ ] 4.1 Run every automated check and look at the page at phone, tablet and desktop sizes; verify there are no errors and the explanation reads well at each size
