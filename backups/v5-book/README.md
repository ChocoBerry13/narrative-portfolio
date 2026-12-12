# V5.0 Book candidate restore

Source tree: `70f3f92c8a7991583c978e4842deb3aafb0db98a`. Candidate checkout commit: `951b211c5d3973116292bddd9c998e4c8fd0cdd1`. This backup does not deploy the website.

Use the owner's independent V4.6 v30 snapshot, `Portfolio_V46_V30_Full_Source.zip`, with ZIP SHA-256 `c89478be1452c1ee49f3a9a9223d73e2b08cd3caf27b740365e652662eddcaed`. Alternatively, start from the Sites v30 commit `65e509027494cab84ac416ed40cf1f3df30c853a`. Its source tree must be `0e249044415cb3bcccc599b2f2a833b2d92297cd`.

Extract the snapshot to a fresh directory, run `git init` and `git add -A`, and verify the tree via `git write-tree`. Decode the patch outside the extracted directory, then apply it.

```sh
base64 --decode Portfolio_V5_Book.patch.gz.b64 > Portfolio_V5_Book.patch.gz
sha256sum Portfolio_V5_Book.patch.gz
gzip -dc Portfolio_V5_Book.patch.gz > Portfolio_V5_Book.patch
git -C /path/to/source apply --index --check /absolute/path/Portfolio_V5_Book.patch
git -C /path/to/source apply --index /absolute/path/Portfolio_V5_Book.patch
git -C /path/to/source write-tree
```

Compressed patch SHA-256: `a586b1e5a21606052a9a65d5991585a973f55905037e774e7860d1e689ab4e6c`. The final tree must match the V5.0 source tree above. Serve `dist/` over static HTTP. The independent V5.0 full Git bundle also contains both source trees.
