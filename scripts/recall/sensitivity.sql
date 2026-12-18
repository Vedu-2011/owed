-- How the headline moves under stricter or looser rules. COUNTS ONLY: production rules are not changed.
-- Run: export RUN_DIR=... DL_DIR=public-data/live/download; envsubst < scripts/recall/sensitivity.sql | duckdb -no-agent -csv
create or replace table c as
  select *, try_cast(cash_usd as decimal(24,2)) cash from read_csv('${DL_DIR}/confirmed.csv', all_varchar=true);
select 'today' variant, count(*) properties, sum(cash) cash_usd from c
union all select 'stricter: IRS NAME matches only (drop SORT_NAME matches)', count(*), sum(cash) from c where match_reasons not like '%SORT_NAME%'
union all select 'stricter: also no short-form expansions (ASSOC, PTA ...)', count(*), sum(cash) from c where match_reasons not like '%SORT_NAME%' and match_reasons not like '%Expanded the%'
union all select 'stricter: same street required', count(*), sum(cash) from c where match_reasons like '%Same street%'
union all select 'stricter: all three above', count(*), sum(cash) from c where match_reasons not like '%SORT_NAME%' and match_reasons not like '%Expanded the%' and match_reasons like '%Same street%'
union all select 'stricter: without the largest 1 property', count(*), sum(cash) from (select cash from c order by cash desc nulls last offset 1)
union all select 'stricter: without the largest 5 properties', count(*), sum(cash) from (select cash from c order by cash desc nulls last offset 5)
union all select 'stricter: without the largest 10 properties', count(*), sum(cash) from (select cash from c order by cash desc nulls last offset 10)
union all select 'looser: add the Likely tier (published)', (select count(*) from c) + count(*), (select sum(cash) from c) + sum(try_cast(cash_usd as decimal(24,2))) from read_csv('${DL_DIR}/likely.csv', all_varchar=true);

-- Looser: Can't-tell properties (unpaid) whose name looks (almost) exact, by what held them back.
create or replace table cash as
  select id, any_value(amount) amount, any_value(claimState) claimState from '${RUN_DIR}/parquet/controller_orgs.parquet' group by id;
create or replace table ct as
  select m.propertyId, m.nameScore, m.reasonCodes, cash.amount, cash.claimState
  from '${RUN_DIR}/match/matches.parquet' m join cash on cash.id = m.propertyId
  where m.tier = 'cant_tell' and cash.claimState <> 'paid';
select 'looser (not applied): Can''t-tell with name score >= 95, all reasons' variant, count(*) properties, sum(amount) cash_usd from ct where nameScore >= 95
union all select 'looser: ... held back ONLY by street conflict (plus weak_name)', count(*), sum(amount) from ct where nameScore >= 95 and list_sort(reasonCodes) in (['street_conflict','weak_name'], ['street_conflict'])
union all select 'looser: ... held back ONLY by zip conflict and/or no anchor (plus weak_name)', count(*), sum(amount) from ct where nameScore >= 95 and list_has_all(['weak_name','zip_conflict','missing_anchor'], reasonCodes) and (list_contains(reasonCodes,'zip_conflict') or list_contains(reasonCodes,'missing_anchor'))
union all select 'looser: ... held back ONLY by "ambiguous" (another org looks as good)', count(*), sum(amount) from ct where nameScore >= 95 and list_contains(reasonCodes, 'ambiguous')
union all select 'looser: Can''t-tell with name score 90 to under 95', count(*), sum(amount) from ct where nameScore >= 90 and nameScore < 95
union all select 'looser: Can''t-tell with name score 85-90', count(*), sum(amount) from ct where nameScore >= 85 and nameScore < 90;
