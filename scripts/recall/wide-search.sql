-- WIDE SEARCH for the recall estimate. Looks at EVERY State owner row (organization-looking, "$500 and up" file) against EVERY IRS
-- California organization, with no city or ZIP rule, using only words. A pair is a candidate when the two names share at least one rare word
-- (a word used by at most 200 names; or the same first two words; or the same word set) AND (their word sets overlap by at least half OR a spelling similarity is at least 0.90).
-- Output has names: it stays in the data folder, never in the repo.
--   duckdb -no-agent -c ".read scripts/recall/wide-search.sql"   with the :RUN, :OUT folders set as env vars RUN_DIR and OUT_DIR
-- (Run with: RUN_DIR=... OUT_DIR=... envsubst < scripts/recall/wide-search.sql | duckdb -no-agent)
attach '${RUN_DIR}/match/${RUN_KEY}/blocks.duckdb' as b (read_only);
create macro norm(s) as trim(regexp_replace(regexp_replace(replace(upper(coalesce(s, '')), '&', ' AND '), '[^A-Z0-9 ]', ' ', 'g'), '\s+', ' ', 'g'));
create table own as select row_id oid, input->>'id' pid, input->>'ownerName' name, input->>'ownerCity' city, input->>'ownerZip' zip from b.owners;
-- one row per IRS name variant (NAME and SORT_NAME), so either can be the one that matches
create table gn as
  select row_id gid, input->>'ein' ein, input->>'name' name, input->>'city' city, input->>'zip' zip, 'name' src from b.organizations
  union all
  select row_id, input->>'ein', input->>'altName', input->>'city', input->>'zip', 'alt' from b.organizations where input->>'altName' is not null and length(input->>'altName') > 2;
-- glue words that carry no identity
create macro stopw() as ['THE','OF','AND','INC','INCORPORATED','A','AT','FOR','IN','CORP','CORPORATION','CO','LLC','LTD','DBA','NA','CA'];
create table otoks as select oid, list_distinct(list_filter(string_split(norm(name), ' '), lambda x: length(x) > 1 and not list_contains(stopw(), x))) toks, norm(name) nn from own;
create table gtoks as select gid, list_distinct(list_filter(string_split(norm(name), ' '), lambda x: length(x) > 1 and not list_contains(stopw(), x))) toks, norm(name) nn from gn;
create table df as select t, count(*) n from (select unnest(toks) t from otoks union all select unnest(toks) from gtoks) group by 1;
create table orare as select oid, t from (select oid, unnest(toks) t from otoks) join df using (t) where n <= 200;
create table grare as select gid, t from (select gid, unnest(toks) t from gtoks) join df using (t) where n <= 200;
-- names made only of common words ("FIRST BAPTIST CHURCH") have no rare word, so also pair names that share their first two words or the same word set
create table okeys as select oid, array_to_string(list_sort(toks), ' ') k from otoks union all select oid, array_to_string(toks[1:2], ' ') from otoks where len(toks) >= 2;
create table gkeys as select gid, array_to_string(list_sort(toks), ' ') k from gtoks union all select gid, array_to_string(toks[1:2], ' ') from gtoks where len(toks) >= 2;
create table cand as
  select o.oid, g.gid from orare o join grare g using (t)
  union select o.oid, g.gid from okeys o join gkeys g using (k);
create table wide as
  select c.oid, c.gid, own.pid, gn.ein, gn.src,
         own.name oname, own.city ocity, own.zip ozip, gn.name gname, gn.city gcity, gn.zip gzip,
         len(list_intersect(ot.toks, gt.toks)) * 1.0 / nullif(len(list_distinct(list_concat(ot.toks, gt.toks))), 0) jaccard,
         jaro_winkler_similarity(ot.nn, gt.nn) jw
  from cand c join own using (oid) join gn using (gid) join otoks ot on ot.oid = c.oid join gtoks gt on gt.gid = c.gid;
create table keep as select * from wide where jaccard >= 0.5 or jw >= 0.90;
-- best name variant per (owner row, EIN)
create table best as select * from (select *, row_number() over (partition by oid, ein order by jaccard desc, jw desc) r from keep) where r = 1;
copy (select * exclude (r) from best) to '${OUT_DIR}/wide_pairs.parquet' (format parquet);
select count(*) wide_pairs, count(distinct oid) owner_rows, count(distinct ein) orgs from best;
