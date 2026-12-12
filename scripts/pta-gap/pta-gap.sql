-- PTA GAP (job JJ, analysis only). Placeholders: @DATA@ = DATA_DIR. Reads the loader + matcher outputs; changes nothing.
-- Output is a few result sets (aggregates) printed by pta-gap.mjs; names go only to DATA_DIR/bench-private/pta-gap.md.
CREATE MACRO clean(s) AS trim(regexp_replace(regexp_replace(replace(upper(coalesce(s, '')), '&', ' AND '), '[^A-Z0-9 ]', ' ', 'g'), '\s+', ' ', 'g'));
-- Word clean-up used only by this analysis (NOT the engine): unit number out, a few short forms spelled out, plurals folded.
CREATE MACRO words(s) AS trim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(
  regexp_replace(clean(s), '^[0-9]{1,5} ', ''),
  '\b(SCHL|SCH)\b', 'SCHOOL', 'g'), '\b(ELEM|ELEMENT)\b', 'ELEMENTARY', 'g'), '\bMID\b', 'MIDDLE', 'g'), '\bJR\b', 'JUNIOR', 'g'),
  '\b(ASSN|ASSOC)\b', 'ASSOCIATION', 'g'), '\bORG\b', 'ORGANIZATION', 'g'), '\b(PARENT|TEACHER|STUDENT)S\b', '\1', 'g'), '\bBOOSTERS\b', 'BOOSTER', 'g'));
CREATE MACRO ptype(w) AS CASE
  WHEN regexp_matches(w, '\bPTSA\b|PARENT TEACHER STUDENT ASSOCIATION') THEN 'PTSA'
  WHEN regexp_matches(w, '\bPTA\b|PARENT TEACHER ASSOCIATION') THEN 'PTA'
  WHEN regexp_matches(w, '\bPTO\b|PARENT TEACHER ORGANIZATION') THEN 'PTO'
  WHEN regexp_matches(w, '\bBOOSTER\b') THEN 'BOOSTER' END;
CREATE MACRO toks(w) AS string_split(w, ' ');
CREATE MACRO lvl(w) AS array_to_string(list_filter(toks(w), lambda t: t IN ('ELEMENTARY','MIDDLE','HIGH','JUNIOR','INTERMEDIATE','PRIMARY')), ' ');
CREATE MACRO core(w) AS array_to_string(list_filter(toks(w), lambda t: t NOT IN ('','THE','OF','AND','INC','PTA','PTSA','PTO','PARENT','TEACHER','STUDENT','ASSOCIATION','ORGANIZATION','SCHOOL','BOOSTER','CLUB','ELEMENTARY','MIDDLE','HIGH','JUNIOR','INTERMEDIATE','PRIMARY')), ' ');
CREATE MACRO zip5(z) AS CASE WHEN regexp_matches(coalesce(z, ''), '^[0-9]{5}') AND left(z, 5) <> '00000' THEN left(z, 5) END;

-- Street written two ways ("AVENUE" / "AVE", "01 X WAY" / "1 X WAY", suite left off): fold to one spelling. The engine compares street text exactly.
CREATE MACRO sfold(s) AS trim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(
  regexp_replace(clean(s), '\b(SUITE|STE|UNIT|APT|APARTMENT|BLDG|BUILDING|SPACE|SPC|RM|ROOM)\b.*$', ''),
  '^0+([0-9])', '\1'),
  '\b(AVENUE|AV)\b', 'AVE', 'g'), '\bSTREET\b', 'ST', 'g'), '\bDRIVE\b', 'DR', 'g'), '\b(ROAD)\b', 'RD', 'g'),
  '\b(BOULEVARD|BOULEVRD)\b', 'BLVD', 'g'));
CREATE MACRO sfold2(s) AS trim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(sfold(s),
  '\bLANE\b', 'LN', 'g'), '\bCOURT\b', 'CT', 'g'), '\bPLACE\b', 'PL', 'g'), '\bCIRCLE\b', 'CIR', 'g'), '\bHIGHWAY\b', 'HWY', 'g'),
  '\b(NORTH|SOUTH|EAST|WEST)\b', '\1', 'g'));
CREATE MACRO sdir(s) AS regexp_replace(regexp_replace(regexp_replace(regexp_replace(sfold2(s), '\bNORTH\b', 'N', 'g'), '\bSOUTH\b', 'S', 'g'), '\bEAST\b', 'E', 'g'), '\bWEST\b', 'W', 'g');
-- "near": same house number and same first street word (catches a cut-off or missing ending)
CREATE MACRO snear(a, b) AS split_part(sdir(a), ' ', 1) = split_part(sdir(b), ' ', 1) AND split_part(sdir(a), ' ', 2) = split_part(sdir(b), ' ', 2) AND sdir(a) <> '';
CREATE MACRO sclass(a, b) AS CASE
  WHEN coalesce(clean(a), '') = '' OR coalesce(clean(b), '') = '' THEN 'one street missing'
  WHEN regexp_matches(clean(a), '^(PO|P O|POST OFFICE) BOX') OR regexp_matches(clean(b), '^(PO|P O|POST OFFICE) BOX') THEN 'P.O. box on one side (engine: no conflict)'
  WHEN clean(a) = clean(b) THEN 'same text'
  WHEN sdir(a) = sdir(b) THEN 'same after folding AVENUE/AVE, DRIVE/DR, zeros, suite'
  WHEN snear(a, b) THEN 'same house number + street word (ending cut off)'
  ELSE 'really a different street' END;

CREATE TEMP TABLE co AS SELECT * FROM read_parquet('@DATA@/parquet/controller_orgs.parquet') WHERE id IS NOT NULL;
CREATE TEMP TABLE irs AS SELECT * FROM read_parquet('@DATA@/parquet/irs_ca_orgs.parquet');
CREATE TEMP TABLE m AS SELECT * FROM read_parquet('@DATA@/match/matches.parquet');
CREATE TEMP TABLE sch_re AS SELECT '\b(?:PTA|PTSA|PTO|BOOSTERS?|SCHOOLS?|ACADEMY|UNIVERSITY|COLLEGE|PARENT[- ]TEACHER)\b' AS re;

-- the same 4,369 properties the scale job counted ("school / PTA / booster"): one row per property
CREATE TEMP TABLE sch AS
  SELECT id, max(amount) AS amount,
         arg_max(ownerName, length(ownerName)) FILTER (WHERE regexp_matches(upper(ownerName), (SELECT re FROM sch_re))) AS nm
  FROM co GROUP BY id HAVING bool_or(regexp_matches(upper(ownerName), (SELECT re FROM sch_re)));
CREATE TEMP TABLE sk AS SELECT sch.*,
  CASE WHEN regexp_matches(upper(nm), '\b(PTA|PTSA|PTO|PARENT[- ]TEACHER)\b') THEN 'PTA / PTSA / PTO'
       WHEN regexp_matches(upper(nm), '\bBOOSTERS?\b') THEN 'booster club'
       WHEN regexp_matches(upper(nm), 'SCHOOL DISTRICT|UNIFIED|\bUSD\b|OFFICE OF EDUCATION|BOARD OF EDUCATION|COLLEGE DISTRICT|\bREGENTS\b|SCHOOL BOARD|SCHOOLS? DIST|JOINT UNION|ELEMENTARY DIST|UNION HIGH') THEN 'school district / board'
       WHEN regexp_matches(upper(nm), 'UNIVERSITY|COLLEGE') THEN 'university / college'
       ELSE 'school / academy' END AS sub,
  m.tier, m.reasonCodes AS rc, m.ein AS top_ein, m.nameScore
FROM sch LEFT JOIN m ON m.propertyId = sch.id;

-- STEP 1: why did each property not reach Confirmed? One bucket each, first rule that hits wins.
CREATE TEMP TABLE bucket AS SELECT sk.*, CASE
  WHEN tier = 'confirmed' THEN '0 already Confirmed'
  WHEN tier = 'likely' THEN '1 already Likely'
  WHEN tier IS NULL THEN '2 no IRS candidate at all'
  WHEN sub IN ('school district / board') OR list_contains(rc, 'host_campus_name')
       OR regexp_matches(upper(nm), 'UNIVERSITY OF CALIFORNIA|STATE UNIVERSITY|COMMUNITY COLLEGE|CITY COLLEGE|REGENTS|PUBLIC SCHOOL') THEN '3 looks like a school district, public campus or university itself'
  WHEN list_contains(rc, 'weak_name') OR list_contains(rc, 'missing_informative_token') OR list_contains(rc, 'name_conflict')
       OR list_contains(rc, 'legal_ending_conflict') OR list_contains(rc, 'chapter_conflict') THEN '4 name differs (best IRS name is not close)'
  WHEN list_contains(rc, 'ambiguous') THEN '5 several candidates'
  WHEN list_contains(rc, 'city_conflict') THEN '6 candidate, but the city is different'
  WHEN list_contains(rc, 'street_conflict') OR list_contains(rc, 'zip_conflict') OR list_contains(rc, 'missing_anchor') THEN '7 name fits, but street or ZIP is different'
  ELSE '8 other (missing city, status, unverified alias)' END AS bkt FROM sk;
SELECT 'BUCKETS' AS part, bkt, count(*)::BIGINT AS n, coalesce(sum(amount), 0)::VARCHAR AS usd FROM bucket GROUP BY bkt ORDER BY bkt;
SELECT 'KINDXBUCKET' AS part, sub, left(bkt, 1) AS b, count(*)::BIGINT AS n, coalesce(sum(amount), 0)::VARCHAR AS usd FROM bucket GROUP BY ALL ORDER BY sub, b;
SELECT 'KIND' AS part, sub, count(*)::BIGINT AS n, coalesce(sum(amount), 0)::VARCHAR AS usd FROM bucket GROUP BY sub ORDER BY sub;

-- STEP 2a: how IRS writes California PTA units
CREATE TEMP TABLE irs_pta AS SELECT *, ptype(words(name)) AS t_name, ptype(words(altName)) AS t_alt FROM irs;
SELECT 'IRS_FACTS' AS part,
  count(*) FILTER (WHERE regexp_matches(upper(name), 'CONGRESS OF PARENT'))::BIGINT AS congress_named_units,
  count(DISTINCT name) FILTER (WHERE regexp_matches(upper(name), 'CONGRESS OF PARENT'))::BIGINT AS congress_name_spellings,
  count(*) FILTER (WHERE regexp_matches(upper(name), 'CONGRESS OF PARENT') AND altName IS NOT NULL)::BIGINT AS congress_with_unit_name_in_sortname,
  count(*) FILTER (WHERE "GROUP" = '0646')::BIGINT AS group_0646_units,
  count(*) FILTER (WHERE (t_name IN ('PTA','PTSA','PTO') OR t_alt IN ('PTA','PTSA','PTO')) AND NOT regexp_matches(upper(name), 'CONGRESS OF PARENT'))::BIGINT AS other_pta_named_orgs,
  count(*) FILTER (WHERE t_name = 'PTO' OR t_alt = 'PTO')::BIGINT AS pto_orgs,
  count(*) FILTER (WHERE t_name = 'BOOSTER' OR t_alt = 'BOOSTER')::BIGINT AS booster_orgs
FROM irs_pta;

-- owners that are the generic state-PTA name (unit number only, or none): cannot point to one unit
CREATE TEMP TABLE generic_state AS SELECT b.* FROM bucket b WHERE regexp_matches(upper(b.nm), 'CONGRESS|CA CONG|CALIF.* (PARENT|PTA)') AND regexp_matches(upper(b.nm), 'PARENT|TCHR|TEACHER');
SELECT 'GENERIC_STATE_PTA_OWNERS' AS part, count(*)::BIGINT AS n, coalesce(sum(amount), 0)::VARCHAR AS usd, count(*) FILTER (WHERE tier = 'confirmed')::BIGINT AS already_confirmed FROM generic_state;

-- STEP 2b: the SAFE rule, tried on paper. Owner = PTA / PTSA / PTO / booster-type name. IRS side = NAME and SORT_NAME.
CREATE TEMP TABLE own AS
  SELECT DISTINCT b.id, b.amount, b.tier, b.rc, b.sub, upper(c.ownerName) AS oname, c.ownerCity, c.ownerStreet, zip5(c.ownerZip) AS z,
         clean(c.ownerCity) AS ccity, ptype(words(c.ownerName)) AS ty, core(words(c.ownerName)) AS ck, lvl(words(c.ownerName)) AS lv
  FROM bucket b JOIN co c ON c.id = b.id
  WHERE regexp_matches(upper(c.ownerName), (SELECT re FROM sch_re)) AND ptype(words(c.ownerName)) IS NOT NULL
    AND NOT regexp_matches(upper(c.ownerName), 'CONGRESS|CA CONG') AND length(core(words(c.ownerName))) >= 4;
CREATE TEMP TABLE irsv AS
  SELECT ein, name, altName, street, city, zip, v, ptype(words(v)) AS ty, core(words(v)) AS ck, lvl(words(v)) AS lv, clean(city) AS ccity
  FROM (SELECT *, unnest([name, altName]) AS v FROM irs) WHERE v IS NOT NULL AND "STATUS" = '01'
    AND NOT regexp_matches(upper(v), 'CONGRESS OF PARENT') AND ptype(words(v)) IS NOT NULL AND length(core(words(v))) >= 4;
-- pairs: same type, same core words, same ZIP, same city, level words equal or missing on one side
CREATE TEMP TABLE pr AS
  SELECT o.id, o.amount, o.tier, o.rc, o.sub, o.oname, o.ownerStreet, i.ein, i.name AS irs_name, i.altName, i.street AS irs_street, i.city AS irs_city, i.zip AS irs_zip, o.ty, o.lv AS olv, i.lv AS ilv,
         (o.lv = i.lv) AS same_level
  FROM own o JOIN irsv i ON i.ty = o.ty AND i.ck = o.ck AND i.zip = o.z AND i.ccity = o.ccity AND (o.lv = i.lv OR o.lv = '' OR i.lv = '');
CREATE TEMP TABLE pc AS SELECT id, count(DISTINCT ein)::BIGINT AS n_ein, min(ein) AS ein, bool_and(same_level) AS same_level, any_value(amount) AS amount, any_value(tier) AS tier, any_value(rc) AS rc, any_value(ty) AS ty FROM pr GROUP BY id;
-- safe = exactly one IRS group, and the engine did not already flag a name / alias / status trouble on that property
CREATE TEMP TABLE safe AS SELECT * FROM pc WHERE n_ein = 1 AND coalesce(tier, 'none') <> 'confirmed'
  AND NOT (rc IS NOT NULL AND (list_contains(rc, 'name_conflict') OR list_contains(rc, 'chapter_conflict') OR list_contains(rc, 'status_warning') OR list_contains(rc, 'unverified_dba') OR list_contains(rc, 'legal_ending_conflict')));
SELECT 'RULE_FUNNEL' AS part, 'owner names of PTA/PTSA/PTO/booster type, not the generic state name' AS step, count(DISTINCT id)::BIGINT AS n, sum(amount)::VARCHAR AS usd FROM (SELECT DISTINCT id, amount FROM own)
UNION ALL SELECT 'RULE_FUNNEL', 'with an IRS unit of the same type + same words + same ZIP + same city', count(*)::BIGINT, sum(amount)::VARCHAR FROM pc
UNION ALL SELECT 'RULE_FUNNEL', '...of which already Confirmed', count(*)::BIGINT, sum(amount)::VARCHAR FROM pc WHERE tier = 'confirmed'
UNION ALL SELECT 'RULE_FUNNEL', '...of which several IRS units fit (dropped)', count(*)::BIGINT, sum(amount)::VARCHAR FROM pc WHERE n_ein > 1 AND coalesce(tier, 'none') <> 'confirmed'
UNION ALL SELECT 'RULE_FUNNEL', '...of which the engine saw a name/alias/status trouble (dropped)', count(*)::BIGINT, sum(amount)::VARCHAR FROM pc WHERE n_ein = 1 AND coalesce(tier, 'none') <> 'confirmed' AND id NOT IN (SELECT id FROM safe)
UNION ALL SELECT 'RULE_FUNNEL', 'SAFE: one unit fits, new Confirmed', count(*)::BIGINT, sum(amount)::VARCHAR FROM safe
UNION ALL SELECT 'RULE_FUNNEL', '  - level words identical (strictest)', count(*)::BIGINT, sum(amount)::VARCHAR FROM safe WHERE same_level
UNION ALL SELECT 'RULE_FUNNEL', '  - one side had no level word (e.g. "X PTA" vs "X ELEMENTARY PTA")', count(*)::BIGINT, sum(amount)::VARCHAR FROM safe WHERE NOT same_level;
SELECT 'SAFE_BY_STREET' AS part, sclass(p.ownerStreet, p.irs_street) AS street, count(*)::BIGINT AS n, sum(s.amount)::VARCHAR AS usd
  FROM safe s JOIN (SELECT DISTINCT ON (id) * FROM pr) p ON p.id = s.id GROUP BY 2 ORDER BY 2;
SELECT 'SAFE_LEVEL_X_STREET' AS part, s.same_level, (sclass(p.ownerStreet, p.irs_street) IN ('same text', 'same after folding AVENUE/AVE, DRIVE/DR, zeros, suite', 'same house number + street word (ending cut off)')) AS street_agrees, count(*)::BIGINT AS n, sum(s.amount)::VARCHAR AS usd
  FROM safe s JOIN (SELECT DISTINCT ON (id) * FROM pr) p ON p.id = s.id GROUP BY 2, 3 ORDER BY 2, 3;
SELECT 'SAFE_BY_TYPE' AS part, ty, count(*)::BIGINT AS n, sum(amount)::VARCHAR AS usd FROM safe GROUP BY ty ORDER BY ty;
SELECT 'SAFE_BY_ENGINE' AS part, CASE WHEN rc IS NULL THEN 'engine had no candidate' WHEN list_contains(rc, 'street_conflict') AND NOT list_contains(rc, 'weak_name') THEN 'engine: name fit, street differs (only blocker)'
  WHEN list_contains(rc, 'weak_name') OR list_contains(rc, 'missing_informative_token') THEN 'engine: name score too low (word spelled differently)' ELSE 'engine: other' END AS why, count(*)::BIGINT AS n, sum(amount)::VARCHAR AS usd FROM safe GROUP BY 2 ORDER BY 2;
-- of the whole school bucket pool: how many of the 4,369 are PTA-like (what share the rule could ever reach)
SELECT 'POOL' AS part, count(*)::BIGINT AS ptaish_properties, sum(amount)::VARCHAR AS usd FROM (SELECT DISTINCT id, amount FROM own);

-- STEP 2c: the same question for ANY owner in the school-looking pool, by exact name (letters, "&", legal ending, leading "THE" folded)
CREATE MACRO ename(s) AS trim(regexp_replace(regexp_replace(regexp_replace(words(s), '^THE ', ''), '\b(INC|INCORPORATED|CORP|CORPORATION|LLC|LTD|CO)$', ''), '\s+', ' ', 'g'));
CREATE TEMP TABLE own2 AS SELECT DISTINCT b.id, b.amount, b.tier, b.sub, b.rc, ename(c.ownerName) AS en, zip5(c.ownerZip) AS z, clean(c.ownerCity) AS ccity, c.ownerStreet, c.ownerName
  FROM bucket b JOIN co c ON c.id = b.id WHERE regexp_matches(upper(c.ownerName), (SELECT re FROM sch_re)) AND length(ename(c.ownerName)) >= 8 AND NOT regexp_matches(upper(c.ownerName), 'CONGRESS|CA CONG');
CREATE TEMP TABLE irs2 AS SELECT DISTINCT ein, ename(v) AS en, zip, clean(city) AS ccity, street FROM (SELECT *, unnest([name, altName]) AS v FROM irs) WHERE v IS NOT NULL AND "STATUS" = '01' AND NOT regexp_matches(upper(v), 'CONGRESS OF PARENT');
CREATE TEMP TABLE pr2 AS SELECT o.id, any_value(o.amount) AS amount, any_value(o.tier) AS tier, any_value(o.sub) AS sub, count(DISTINCT i.ein) AS n_ein, any_value(sclass(o.ownerStreet, i.street)) AS street
  FROM own2 o JOIN irs2 i ON i.en = o.en AND i.zip = o.z AND i.ccity = o.ccity GROUP BY o.id;
SELECT 'EXACT_NAME_POOL' AS part, sub, coalesce(tier, 'none') AS engine_tier, n_ein = 1 AS one_unit, street, count(*)::BIGINT AS n, sum(amount)::VARCHAR AS usd FROM pr2 GROUP BY ALL ORDER BY sub, engine_tier, one_unit, street;

-- STEP 2d (side question, whole org-looking pool, any kind): exact name + same ZIP + same city + one IRS group, engine not Confirmed, split by how the streets compare
CREATE TEMP TABLE prop_amt AS SELECT id, max(amount) AS amount FROM co GROUP BY id;
CREATE TEMP TABLE own3 AS SELECT DISTINCT c.id, ename(c.ownerName) AS en, zip5(c.ownerZip) AS z, clean(c.ownerCity) AS ccity, c.ownerStreet
  FROM co c WHERE length(ename(c.ownerName)) >= 8 AND zip5(c.ownerZip) IS NOT NULL AND NOT regexp_matches(upper(c.ownerName), 'CONGRESS|CA CONG');
CREATE TEMP TABLE pr3 AS SELECT o.id, count(DISTINCT i.ein) AS n_ein, any_value(sclass(o.ownerStreet, i.street)) AS street
  FROM own3 o JOIN irs2 i ON i.en = o.en AND i.zip = o.z AND i.ccity = o.ccity GROUP BY o.id;
SELECT 'ALL_EXACT' AS part, coalesce(m.tier, 'none') AS engine_tier, p.n_ein = 1 AS one_unit, p.street, count(*)::BIGINT AS n, sum(a.amount)::VARCHAR AS usd
  FROM pr3 p JOIN prop_amt a ON a.id = p.id LEFT JOIN m ON m.propertyId = p.id GROUP BY ALL ORDER BY 2, 3, 4;
