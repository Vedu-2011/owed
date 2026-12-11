# Thursday Controller refresh plan

This folder holds the plan for Dec 10. There is no scheduled job yet.

1. Check the [Controller download page](https://sco.ca.gov/upd_download_property_records.html) for the $500-and-up archive. Download to a separate private snapshot directory. Record the server's modification time and the archive hash. Keep the Dec 2 snapshot for comparison and report if the new archive is unchanged.
2. Check all CSV headers and run `pipeline/load/controller.ts` with `DATA_DIR` pointing to the new snapshot folder. Compare row counts, distinct property IDs and reported cash against the baseline before comparing claims.
3. Compare raw pending and paid counts for previously matched property IDs that are visible in both snapshots. Collapse repeated owner rows by property ID and verify that their claim counts agree. Keep new IDs, missing IDs and contradictory claim counts out of the before-and-after calculation.
4. A net increase in pending plus paid counts is evidence of a net increase across snapshots. A pending decline alongside a paid increase may be a transition of an existing claim. The snapshots have no claim dates or attribution to Owed, and a missing ID does not establish that a claim was made. Report the observation and the two file dates if the comparison supports it.
