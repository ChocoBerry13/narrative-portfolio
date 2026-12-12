# V5.1 candidate restore

Required V5.0 base is commit 951b211c5d3973116292bddd9c998e4c8fd0cdd1, tree 70f3f92c8a7991583c978e4842deb3aafb0db98a. Previous V5.0 restore instructions live in backups/v5-book/README.md.

From this directory, decode the two ordered patches outside the clean base checkout.

```sh
cat patch/part-* | gzip -dc > /tmp/V51_Operating.patch
base64 -d V51_Final_QA.patch.gz.b64 | gzip -dc > /tmp/V51_Final_QA.patch
git -C /path/to/v50 apply --index /tmp/V51_Operating.patch
git -C /path/to/v50 apply --index /tmp/V51_Final_QA.patch
git -C /path/to/v50 write-tree
```

Final commit 116994932fa0ee6c906e2ebe01a290c326c9c31f, final tree 5e7be81fa5fa79779ea08d3a9af448d8dd41ace3. The first patch includes all 32 new image assets; the second incorporates final browser QA corrections.
Compressed first patch SHA-256: 1ab3d346e36824e98313b9b972dc0bc563d01843a56f228549a5818e18da2397.
Compressed second patch SHA-256: 1becccb73dec78ece5b6965ff8ff730b263228279891d1c059dc0bc0e1a5b757.
