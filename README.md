# FOE-Data by Vorilo

Documentation version 1.2 - Simplified player ranking (2026-12-23)

Independent, non-commercial Forge of Empires community statistics project.

## Project scope
- World: Brisgard (NL2)
- Unity (25025)
- Unity Academy (14575)
- Player rankings, guild membership, activity calendar and guild changes

## Validated player baseline - 2026-12-18
- Primary source: InnoGames.
- 19,298 unique players, 386 server pages.
- Complete ranks 1-19,298; no duplicate players.
- 1,237 missing battle values remain unknown.
- 15,311 players above 5,000 points.
- Dashboard, player rankings and guild overview now use the latest full capture from data/player-captures.json.
- Guild overview and member lists are calculated from the player baseline: 2,818 guilds, 8,985 guild members and 10,313 players without a guild.
- Historical activity and player-profile guild history retain the earlier sample datasets.
- Guild totals sum known individual player statistics; they are not official guild points.
- Activity comparisons use the last available observation of the same player and source.

## Architecture
- Private FOE-Data-Database repository: collection, validation, SQLite storage and export.
- GitHub Actions: validated ZIP imports and automatic website publication after manual uploads.
- Public FOE-Data repository: selected normalized statistics and static website.
- Safari Userscripts 0.10 on iPad and Chrome Collector 0.2.7 on laptop: passive response capture during manual navigation.
- No automated gameplay, session credential publication or automatic daily data collection.
- Authorization for automated collection and republication has not been confirmed.

## Historical demonstration sources and limitations
The demonstration uses manually imported sample statistics from ForgeDB, Forge of Empires and ScoreDB.
The ScoreDB snapshot contains 74 Unity members and 45 Unity Academy members, with 3,538 daily records, of which 1,300 contain both measurements.
Missing statistics are shown as unknown.
Point growth and battle growth are indicators, not proof of login activity or resource collection.
No live API connection or automated gameplay.

Official API access and further data usage arrangements are being investigated.

This project is not affiliated with or endorsed by InnoGames or ForgeDB.

Sources:
- https://www.forge-db.com/
- https://foe.scoredb.io/
- https://www.forgeofempires.com/

## Player profiles
- Click player names in player and guild-member tables. Recorded guild changes are retained in individual player profiles.
- Guild and observed-name history ribbons with scrollable segments and hover/tap details.
- Daily points and battles growth shown as separate line charts with a shared period selector.
- Growth is calculated against the last available comparable observation from the same source.
- Historical coverage is incomplete; unknown values are never invented.
- Search includes previously observed names.
- No public raw capture upload or access to the private SQLite database.

## Daily data and visitor analytics
- Full and partial ZIP captures are stored separately. Both contribute to the merged daily activity history. A newer observation replaces only the observed player on the same day. Players absent from a later upload retain their previously received data. The world ranking remains based on the latest complete capture. On 2026-12-21 the full ranking date was 2026-12-20 and 19,272 unique player observations were published for 2026-12-21.
- Full-ranking growth columns retain their exact 1-, 7- and 30-day comparisons. Unknown values remain unknown.
- The header distinguishes the latest complete ranking from the latest activity observation when their dates differ. Exact capture time, device and collector version remain private.
- GoatCounter collects aggregate visits to the four main views: Dashboard, Players, Guilds and Activity. Individual player profiles are not tracked separately.
- Visitor statistics are intended for the site operator; no tracking cookies. See docs/privacy.html.
- No historical visitor numbers are available from before analytics was enabled.

## Public visitor counter
The dashboard footer displays only the cumulative GoatCounter visit total from data/visitor-total.json. The private database repository updates this file every six hours. Detailed analytics and API credentials remain private.

## Guild member activity indicator
The guild member list uses the calendar daily comparison and the latest activity measurement date. Green: two consecutive days of measured growth. Yellow: two to seven consecutive days without change in both statistics. Red: eight or more consecutive days without change in both statistics. Recovery from red starts with yellow on the first active day and returns to green after two consecutive active days. A single inactive day does not cancel green. Unknown: no visible dot when comparable consecutive observations cannot establish a status. Missing observations or decreases cannot establish inactivity. The indicator supports review, not proof of login or absence.

## Individual player activity
Each player profile displays the same current activity indicator before the player name. The individual 30-day calendar uses the shared guild calendar component with a single player row, identical split points/battles indicators, seven-day navigation and interactive daily details. Players without a guild are supported. Existing profile charts and history ribbons remain available.

## Activity calendar comparison and coverage
Points: orange for growth, red for loss, grey only for a measured zero difference. Battles: green for an increase, grey only for a measured zero difference. A completely dotted circle means insufficient data for a reliable comparison, including empty records, initial observations, missing comparison values or a decrease in the cumulative battle count. No half-dotted indicators are shown. Available individual differences remain visible in the day details even when the complete indicator is dotted. Growth over a gap is shown on the next received day, with the comparison dates in the details. Gaps do not count as consecutive inactive or active days. Both guild and individual player calendars use the same seven color combinations.

## Data loading and regression validation
The activity index dates and expected filenames are validated before loading. If activity data fails to load, the dashboard remains available with a visible warning and full-capture activity fallback. On 2026-12-21 the actual loader successfully processed all four published days, including 19,272 players on the latest day. Calendar, profile and guild regression tests passed; the corrected website was confirmed working in Safari.

## Activity comparison regression - 2026-12-22
Real Unity observations confirmed that 74 empty records per day on December 10, 11, 12, 13 and 16 now render as fully dotted (370 indicators). The 74 initial observations on December 18 are also dotted. All seven color combinations, missing values, gaps and negative battle changes passed regression tests. Current Unity status on December 21: 72 green, 2 yellow.

## Shared player activity status and world dashboard
- One cached classification per player and latest activity date is shared by the dashboard, general player ranking, guild member list and individual player profile. The indicator appears immediately before the player name. Select it for the status explanation and measurement date.
- Green: two consecutive active days or retained green after one unchanged day. Yellow: two to seven consecutive unchanged days or recovery not yet confirmed by two active days. Red: eight or more confirmed consecutive unchanged days. Missing comparisons do not establish inactivity; unknown has no visible dot.
- Six clickable dashboard cards: total players and Top 10 side by side, followed by active, sporadically active, inactive and insufficient data. All cards update one player ranking directly beneath the dashboard cards without navigating away. Top 10 is selected by default. Yellow also includes temporary lack of measured growth, not necessarily recent activity.
- Partial captures contribute to activity; the full ranking defines the counted population. No separate world activity classification is used.
- Real-data regression: 19,292 ranked players; 2,560 green; 15,053 yellow; 0 red; 1,679 unknown. Unity: 72 green, 2 yellow. Shared indicator tests for every ranked player and integration tests passed.

## Dashboard navigation and player filters
- The player ranking provides all six selections, combined with the existing search, sorting and pagination. Filter changes preserve the search and sorting and reset to the first results page.
- Top 10 selects world ranks 1 to 10 from the latest complete ranking, rather than the first ten rows of a filtered list.
- The dashboard starts with the Top 10 and retains the six cards above a single shared table. The selected card is highlighted. Clicking another card updates the same table and preserves search and sorting. Player profiles and shared activity classifications remain unchanged.
- On the independent Players page, filter selection is reflected in the URL fragment. Dashboard filters do not change the page or URL. Analytics continues to record only the four main views, never individual filters or search terms.
- Real-data regression: all 19,292 players, 10 top-ranked players, 2,560 green, 15,053 yellow, zero red and 1,679 unknown. The default Top 10, all six inline filters, selected card marking, shared table identity, search, pagination and the independent Players page passed automated checks.

- The shared dashboard and Players ranking displays rank, activity indicator, player name, guild, points and battles. Growth columns are not displayed; historical data and individual player profiles remain unchanged.
