# Opener options: a real person first, then the one number
Written Dec 20, 2026 (gf4 job 120). Rules: `_coord/winner-study/apply/PERSON-RULES.md`. Nobody is invented. Every detail below is backed by the quoted sentence from a page I opened. Vedhanth's own "why" line (the `[VEDHANTH: ...]` slot) always wins over these.

I found only 2 named people in public sources, not 3. A third would have meant stretching a source, so option C is honest about having no person.

## A (recommended, now live in DEVPOST-TOP.template.md): Karen Baker, Yolo Food Bank
Opener: "Karen Baker directs the Yolo County Food Bank. When CBS News showed her that California was holding $2,500 of its money, she asked, 'It's my money?' Owed finds that kind of money for ${{totals.confirmed.cents}} across {{totals.confirmed.orgsWithCash}} nonprofits."
- Source: CBS News, "California is holding $15 billion in unclaimed property. Other states automatically return the money." by Julie Watts, published Mar 11, 2026. https://www.cbsnews.com/news/california-unclaimed-property-state-owes-charities-money/ (opens, checked Dec 20, 2026).
- "'We are the most food-insecure county throughout California,' said Karen Baker, director of the Yolo County Food Bank."
- "So imagine what she could do with $2,500. That's just one of the sums we found in the state's unclaimed property database that belongs to the Yolo Food Bank."
- "'It's my money?' Baker asked, shocked to learn the state didn't automatically notify nonprofits of their unclaimed funds."
- Tie to Owed (our own data, not the article): the Yolo Food Bank (EIN 237111782) is in Owed, with a confirmed match of $2,000 in the State file dated Dec 16, 2026 (`public-data/live/orgs/237111782.json`). The article's $2,500 is from an earlier file, so the opener quotes only the article's figure and attributes it. Do not say Owed found the $2,500.
- Caution: the money was found by CBS, not returned. The opener says "showed her", never "got back". She is a public figure in this story (a director speaking on camera). Do not add her contact details.

## B: Japanese American Citizens League, San Francisco chapter (money actually returned)
Opener: "In August 2024 the State Controller handed the Japanese American Citizens League's San Francisco chapter a $24,087 check for money the State had held for it. The biggest piece sat there as a savings certificate nobody had collected. Owed looks for that kind of money for ${{totals.confirmed.orgsWithCash}} nonprofits."
- Source: California State Controller's Office press release PR24:20, Aug 6, 2024, "Controller Malia M. Cohen Presents a $24k Check to the Japanese American Citizens League – San Francisco Chapter". https://www.sco.ca.gov/eo_pressrel_26217.html. The site refuses scripts (HTTP 403 to curl), so I read the Wayback copy (https://web.archive.org/web/2025/https://www.sco.ca.gov/eo_pressrel_26217.html). A person must open the live link once in a browser before it is used in public.
- "State Controller Malia M. Cohen presented the Japanese American Citizens League – San Francisco Chapter (JACL) with a $24,087 check for unclaimed property. The JACL had two unclaimed properties. One was a claim in the amount of $69.00 for a membership fee and a second claim was in the amount of $24,016.97 for a savings certificate that had not been disbursed to the organization."
- Named person in the companion notice (PR24:18, Aug 2, 2024, https://www.sco.ca.gov/eo_pressrel_26199.html): "David K. Takamura, Vice President, Japanese American Citizens League – San Francisco Chapter" is listed as taking part. No quote from him exists in what I read, so he is not in the opener.
- Why it is second: the money really came back (strong story), but no person speaks, and it is from 2024.

## C: no person (fallback, data first)
Opener: "California's Controller holds about $15 billion in unclaimed property. A CBS News check of the State's list found at least $95,000 owed to food banks, at least $1.3 million to children's hospitals and more than $46,000 to Make-A-Wish. Owed does that search for ${{totals.confirmed.orgsWithCash}} nonprofits, with proof."
- Same CBS article as A. Sentence: "Unclaimed money owed to California nonprofits: A CBS News California Investigates analysis of the State's unclaimed property database found the state owed: California food banks: at least $95,000; Children's hospitals: at least $1.3 million; Make-A-Wish Foundation: more than $46,000."
- Use only if A is vetoed. It has no person, so it scores 0 on the person row.

## Searched and rejected
- A PTA, church, or youth league that found money: I searched news, SCO press releases and CBS. I found none with a named person, so I did not write one. The only adjacent item, the CBS 2012 story of 15-year-old Tanner Call, is a minor and not a nonprofit, so it is not used.
- Pennsylvania "Money Match" stories (Bucks County Sheriff's Office): not California, not a nonprofit.
