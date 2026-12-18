-- Sorts every wide-search pair by what Owed did with it. Run with RUN_DIR, OUT_DIR set (see draw.ts).
create or replace table s as
select w.*, m.tier mtier, m.ein mein,
  case when m.ein is null then 'no_row_match'
       when m.tier in ('confirmed','likely') and m.ein = w.ein then m.tier
       when m.tier in ('confirmed','likely') then 'row_taken_by_other_org'
       when m.ein = w.ein then 'cant_tell_same_org'
       else 'cant_tell_other_org' end status,
  case when jaccard >= 0.99 then 'A_all_words' when jaccard >= 0.75 then 'B_75'
       when jaccard >= 0.5 then 'C_50' else 'D_spelling_only' end wband,
  case when upper(trim(ocity)) = upper(trim(gcity)) or (length(ozip) >= 5 and left(ozip,5) = left(gzip,5))
       then 'geo' else 'nogeo' end geo
from '${OUT_DIR}/wide_pairs.parquet' w
left join '${RUN_DIR}/match/matches.parquet' m on m.ownerRow = w.oid;
