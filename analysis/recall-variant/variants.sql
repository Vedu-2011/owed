-- LOOSER MATCHING VARIANTS, for the "how much is Owed missing?" study (gf6, Dec 18, 2026).
-- Production rules are NOT changed: this only reads the matcher's output (matches.parquet) and the recall wide search (wide_pairs.parquet).
-- Each variant lists (State property, IRS org) pairs that Owed does NOT confirm (not Confirmed, not Likely) but a looser rule would.
-- Output has names, so it goes to the data folder only (OUT_DIR), never into the repo.
-- Run: RUN_DIR=... RECALL_DIR=... OUT_DIR=... envsubst < analysis/recall-variant/variants.sql | duckdb -no-agent
create macro norm(s) as trim(regexp_replace(regexp_replace(replace(upper(coalesce(s, '')), '&', ' AND '), '[^A-Z0-9 ]', ' ', 'g'), '\s+', ' ', 'g'));
create macro stopw() as ['THE','OF','AND','INC','INCORPORATED','A','AT','FOR','IN','CORP','CORPORATION','CO','LLC','LTD','DBA','NA','CA'];
-- Extra short forms (written before any result was seen). The matcher itself expands only ASSN ASSOC FNDN CTR ELEM PTA PTSA PTO.
create table sf(k varchar, v varchar);
insert into sf values ('ASSN','ASSOCIATION'),('ASSOC','ASSOCIATION'),('FNDN','FOUNDATION'),('FDN','FOUNDATION'),('FOUND','FOUNDATION'),('CTR','CENTER'),('CNTR','CENTER'),('ELEM','ELEMENTARY'),('ST','SAINT'),('STS','SAINTS'),('MT','MOUNT'),('FT','FORT'),('UNIV','UNIVERSITY'),('HOSP','HOSPITAL'),('MED','MEDICAL'),('SVC','SERVICE'),('SVCS','SERVICES'),('SERV','SERVICES'),('INTL','INTERNATIONAL'),('NATL','NATIONAL'),('AMER','AMERICAN'),('DEPT','DEPARTMENT'),('DIST','DISTRICT'),('SCH','SCHOOL'),('SCHL','SCHOOL'),('HS','HIGH SCHOOL'),('JR','JUNIOR'),('SR','SENIOR'),('SOC','SOCIETY'),('INST','INSTITUTE'),('EDUC','EDUCATION'),('ED','EDUCATION'),('CONG','CONGREGATION'),('CH','CHURCH'),('CHR','CHRISTIAN'),('BAPT','BAPTIST'),('METH','METHODIST'),('PRESB','PRESBYTERIAN'),('LIB','LIBRARY'),('DEV','DEVELOPMENT'),('RES','RESEARCH'),('SCI','SCIENCE'),('TECH','TECHNOLOGY'),('FED','FEDERATION'),('COMM','COMMUNITY'),('CNTY','COUNTY'),('CO','COUNTY'),('MGMT','MANAGEMENT'),('PROG','PROGRAM'),('ORG','ORGANIZATION'),('BD','BOARD'),('BRO','BROTHERS');
create macro samecity(a, b) as upper(trim(coalesce(a,''))) = upper(trim(coalesce(b,''))) and length(trim(coalesce(a,''))) > 0 and upper(trim(a)) <> 'UNKNOWN';
create macro samezip(a, b) as length(coalesce(a,'')) >= 5 and left(a, 5) = left(coalesce(b,''), 5) and left(a, 5) <> '00000';

create table cash as select id, any_value(ownerName) oname, any_value(ownerCity) ocity, any_value(ownerZip) ozip,
  any_value(amount) amount, any_value(claimState) claimState from '${RUN_DIR}/parquet/controller_orgs.parquet' group by id;
create table irs as select ein, name gname, altName galt, city gcity, zip gzip from '${RUN_DIR}/parquet/irs_ca_orgs.parquet';
create table m as select propertyId pid, ownerRow oid, ein best_ein, tier, nameScore, reasonCodes from '${RUN_DIR}/match/matches.parquet';
create table w as select w.*, m.tier, m.best_ein from '${RECALL_DIR}/wide_pairs.parquet' w left join m on m.oid = w.oid;
-- Word-set keys, computed once per distinct name: plain (glue words dropped) and expanded (extra short forms applied first).
create table names as select distinct oname nm from w union select gname from irs union select galt from irs where galt is not null;
create table toks as select nm, unnest(string_split(norm(nm), ' ')) t from names;
create table keys as
select nm,
  array_to_string(list_sort(list_distinct(list(t) filter (length(t) > 0 and not list_contains(stopw(), t))) ), ' ') kplain,
  array_to_string(list_sort(list_distinct(flatten(list(string_split(coalesce(sf.v, t), ' ')) filter (length(t) > 0)))), ' ') kexp_raw
from toks left join sf on sf.k = toks.t group by nm;
create table nk as select nm, kplain, array_to_string(list_sort(list_filter(string_split(kexp_raw, ' '), lambda x: length(x) > 0 and not list_contains(stopw(), x))), ' ') kexp from keys;

-- V1: same city, ZIP differs. Owed's best candidate, name score >= 95, held back ONLY by a ZIP conflict (plus missing anchor / weak name),
-- and the State city equals the IRS city.
create table v1 as
select 'V1_same_city_zip_differs' variant, m.pid, m.best_ein ein from m join cash c on c.id = m.pid join irs i on i.ein = m.best_ein
where m.tier = 'cant_tell' and m.nameScore >= 95 and list_contains(m.reasonCodes, 'zip_conflict')
  and list_has_all(['zip_conflict','missing_anchor','weak_name'], m.reasonCodes) and samecity(c.ocity, i.gcity);

-- V2: more short forms. The names become the same word set only after expanding the extra short forms above
-- (they differ before), and the city or the ZIP agrees.
create table v2 as
select distinct 'V2_more_short_forms' variant, w.pid, w.ein from w join irs i on i.ein = w.ein
join nk o on o.nm = w.oname join nk g on g.nm = i.gname left join nk ga on ga.nm = i.galt
where (o.kexp = g.kexp and o.kplain <> g.kplain or ga.nm is not null and o.kexp = ga.kexp and o.kplain <> ga.kplain)
  and (samecity(w.ocity, i.gcity) or samezip(w.ozip, i.gzip));

-- V3: renamed / alternate name via IRS SORT_NAME. The State name has the same word set as the IRS SORT_NAME
-- (not the IRS NAME), and the city or the ZIP agrees, but Owed did not confirm the pair.
create table v3 as
select distinct 'V3_sort_name' variant, w.pid, w.ein from w join irs i on i.ein = w.ein
join nk o on o.nm = w.oname join nk g on g.nm = i.gname join nk ga on ga.nm = i.galt
where length(i.galt) > 2 and o.kplain = ga.kplain and o.kplain <> g.kplain
  and (samecity(w.ocity, i.gcity) or samezip(w.ozip, i.gzip));

-- Drop pairs Owed already confirms/likes (same property AND same org), and properties already Confirmed/Likely to any org.
create table allv as select * from (select * from v1 union all select * from v2 union all select * from v3) v
where v.pid not in (select pid from m where tier in ('confirmed','likely'));
-- A property that a variant pairs with 2+ different orgs is "ambiguous" inside that variant: kept out of the counts (careful rule).
create table vpairs as
select a.variant, a.pid, a.ein, c.oname, c.ocity, c.ozip, i.gname, i.galt, i.gcity, i.gzip, c.amount, c.claimState
from allv a join cash c on c.id = a.pid join irs i on i.ein = a.ein
where (a.variant, a.pid) in (select variant, pid from allv group by 1, 2 having count(distinct ein) = 1);
copy vpairs to '${OUT_DIR}/variant_pairs.parquet' (format parquet);
select variant, count(*) properties, count(distinct ein) orgs, count(*) filter (claimState <> 'paid') unpaid,
  sum(amount) filter (claimState <> 'paid') unpaid_cash, max(amount) filter (claimState <> 'paid') top1
from vpairs group by 1 order by 1;
select count(distinct pid) any_variant_props, sum(amount) filter (claimState <> 'paid') from (select distinct pid, amount, claimState from vpairs);
select variant, count(*) ambiguous_props from (select variant, pid from allv group by 1, 2 having count(distinct ein) > 1) group by 1 order by 1;
