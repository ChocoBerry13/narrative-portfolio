# V4.6 Sites refinement backup

Sites source commit: `c71ae300ce6cc19be50817aa336eef6aa9790e22`.

This branch stores an incremental Git bundle. It requires the Sites v25 source commit `ca6742eeeb76ff1b34107c139a08b2fb36940c12` in the restore repository. The GitHub branch tip is a backup metadata commit, not the Sites source commit.

```sh
base64 --decode Portfolio_V46_Refinement_Work_Update.bundle.b64 > /tmp/Portfolio_V46_Refinement_Work_Update.bundle
git -C /path/to/sites-checkout bundle verify /tmp/Portfolio_V46_Refinement_Work_Update.bundle
git -C /path/to/sites-checkout fetch /tmp/Portfolio_V46_Refinement_Work_Update.bundle refs/heads/work/v46-refinement-final:refs/heads/restored/v46-refinement-final
```
