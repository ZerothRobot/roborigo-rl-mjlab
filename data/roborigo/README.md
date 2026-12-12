# Training motion data

These are the NPZ inputs read by the 12450 baseline training configuration at source commit `e325e44009f0c5f6f48aa19b8e83957eaa077296`.

- `gait/`: 376 walking clips used by the upright reset bank and locomotion prior.
- `recovery/`: 8 recovery clips used by the floor reset bank and recovery prior.
- `SHA256SUMS.txt`: SHA-256 for every distributed NPZ, with paths relative to this directory.

Backup pools, previous conversions and files not read by this training configuration are intentionally excluded. The NPZ files are tracked with Git LFS; run `git lfs pull` after cloning or switching to this branch.
