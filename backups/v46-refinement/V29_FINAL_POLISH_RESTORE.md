# Portfolio V4.6 final polish backup

Sites production v29: https://narrative-portfolio-v24-review.risenthyme1.chatgpt.site/
Production source: 36c18f3fe12baea209125ca6978075c6e9607200
Production tree: baba509d1404025e2b4d6fdb05b6249c58e27873
Deployment ID: appgdep_6b1cb3ac53588191b58fba0723392926
Published: 2026-12-12 11:38:49 KST

Restore the previous increments to v28 source 930182c619b60790ff545f349612ac1df7aeca66, then decode Portfolio_V46_Final_Polish_Increment.bundle.b64. SHA-256 of decoded bundle: 40888fafdcfb4ec1978dcf662d17720d24bcead5bb123505f9c650dfaef104ee.

```sh
base64 -d Portfolio_V46_Final_Polish_Increment.bundle.b64 > /tmp/portfolio-v46-final.bundle
git bundle verify /tmp/portfolio-v46-final.bundle
git fetch /tmp/portfolio-v46-final.bundle HEAD
git rev-parse 'FETCH_HEAD^{tree}'
```

The independent source snapshot is Portfolio_V46_Final_Polish_Full_Source.zip in the owner's Library. It includes the hosting manifest and dist tree. Extract into an empty folder, then run git init, git add -A, and git write-tree to verify the tree above. ZIP SHA-256: 093790d1197dbc98a13a15937f6596ebe4b65259e32eb74c8fc4138923abfcfb.
