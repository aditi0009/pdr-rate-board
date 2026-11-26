# PDR Rate Board

A live community board where photodissociation-region (PDR) modelling groups flag chemical reaction rates that are **missing** from a network, look **wrong**, need a **recheck**, or have a **newer measurement** available, confirm each other's reports, change their status, and discuss networks and benchmarks.

Live page (shared store, login required to write): https://claude.ai/artifact/Vkn2g2gSng7DmRnnVtGek7

## What it holds

- **Reports**: one reaction per entry, in the notation of the network it concerns; issue type; the databases or networks concerned (UDfA12, UDfA22, KIDA 2014/2024, OSU, Cloudy, NL97, NL99, Meudon PDR, UCL_PDR, 3D-PDR, own); the rate as given and a suggested rate in modified Arrhenius form k = α (T/300 K)^β exp(−γ/T); temperature range; reference; priority; species tags; status (open, under review, confirmed, resolved, disputed); confirmations ("I see this too", one per person); a comment thread.
- **Discussion**: posts with tags and replies.
- **Groups**: a registry of groups, codes, networks and contacts.
- **How it works**: definitions of the issue types, statuses and the rate notation.

## Choosing a code

Two tabs guide modellers who do not yet know **Meudon PDR, 3D-PDR, Cloudy and UCLCHEM**. They never rank the codes or name a "best" one.

- **Find a code**: describe your problem in your own words. The page picks out the topics it recognises (X-rays, time evolution, ices, 3D geometry, H₂ lines, …), shows them as chips you can remove, and offers topic chips to add if you are unsure of the words. For each topic it lists **every code in alphabetical order** with what its sources state, each statement opening to the quoted passage. An optional "extra keywords" field searches every fact, claim and quoted passage, including code (e.g. "Padovani", "PAH").
- **Codes**: a capability matrix for reference (alphabetical columns), then one section per code (version, licence, requirements, network, links), the codes still to add, and the full source list.

The rule behind both: **no claim without a source**. The knowledge base is the JSON block `#pdr-kb` in `index.html`. Each capability is `{cap, v: yes|partial|no, t: text, s: source id, q: verbatim quote}`, drawn only from arXiv papers, the codes' official documentation and their source code at pinned versions; `code: {s, q}` adds a second quote from the code itself. Each source names its version: when a paper and newer code differ, both are recorded and neither is called wrong. A capability that the sources do not mention is shown as "not documented", which means the sources are silent, not that the code cannot do it. `vocab` holds the search terms behind each topic chip; it is search help, not a claim, so it has no source.

To add a code or a capability: add the source to `sources`, add claims with the exact quoted passage, add search terms to `vocab`, and run `node advisor.test.mjs` (knowledge-base integrity, keyword detection, alphabetical order with no score, keyword search).

## How it is built

`index.html` is a single self-contained page: plain HTML, CSS and JavaScript, no build step, two Google fonts (IBM Plex Sans and Mono). Light and dark themes follow the viewer's setting.

The shared, real-time data (reports, comments, votes, posts, groups) lives in the claude.ai artifact runtime's document store, reached through `window.claude.use("db")` and `window.claude.use("user")`. **Opened anywhere else, for example from GitHub Pages or a local file, the page renders but shows the store as unavailable and cannot read or write reports.** To run it outside claude.ai, replace the `db` and `user` namespaces in the boot section at the bottom of the script with another document store that offers `collection().add/onSnapshot/orderBy/limit`, `doc().set/update/delete/onSnapshot` and a viewer id; the rest of the page does not care where the documents come from.

Access rules declared with the page: everyone who can open it reads everything; contributors and above add reports, comments, posts and groups and change statuses; each person's confirmations are written only by that person (`votes/{self}`), and only the owner can tidy them.

## Files

- `index.html`: the page, including the code knowledge base (`#pdr-kb`)
- `advisor.test.mjs`: checks for the knowledge base and the guide (`node advisor.test.mjs`)
- `README.md`: this file
