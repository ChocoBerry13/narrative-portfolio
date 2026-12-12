# V5.1 Book Finish candidate backup

Source commit: 877eb94db2e4bf1403690a953383d57721b7b0b2
Source tree: b840f0782d9df8e1d9e1c23821495996e4f2d10e
Required base: V5.0 commit 951b211c5d3973116292bddd9c998e4c8fd0cdd1, tree 70f3f92c8a7991583c978e4842deb3aafb0db98a.
V5.0 restore instructions are in the parent backup directory on this branch.

From this directory run `cat patch/part-* > V51_Operating.patch.gz`.
Compressed SHA-256: 1ab3d346e36824e98313b9b972dc0bc563d01843a56f228549a5818e18da2397.
Then expand with gzip, apply with `git -C /path/to/v50 apply --index /absolute/path/V51_Operating.patch` and compare `git write-tree` against the source tree above.
All 32 new assets and production changes are included in the binary patch. This is a candidate backup, not a public deployment.
