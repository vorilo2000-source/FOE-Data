# FOE-Data by Vorilo

Documentation version 0.4 - Daily player history (2026-12-21)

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
- Daily activity is available from 2026-12-19 where consecutive observations are comparable.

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
- Growth is calculated only between consecutive daily observations from the same source.
- Historical coverage is incomplete; unknown values are never invented.
- Search includes previously observed names.
- No public raw capture upload or access to the private SQLite database.

## Daily data and visitor analytics
- Full and partial ZIP captures are stored separately in the private database. The site publishes the latest full capture for each day, not partial rankings.
- Point growth uses exact 1-, 7- and 30-day comparisons. Unknown values remain unknown.
- The header shows only the latest complete observation date. Exact capture time, device and collector version remain private.
- GoatCounter collects aggregate visits to the four main views: Dashboard, Players, Guilds and Activity. Individual player profiles are not tracked separately.
- Visitor statistics are intended for the site operator; no tracking cookies. See docs/privacy.html.
- No historical visitor numbers are available from before analytics was enabled.

## Public visitor counter
The dashboard footer displays only the cumulative GoatCounter visit total from data/visitor-total.json. The private database repository updates this file every six hours. Detailed analytics and API credentials remain private.

## Guild member activity indicator
The guild member list uses the calendar daily comparison and the latest complete measurement date. Green: two consecutive days of measured growth. Yellow: two to seven consecutive days without change in both statistics. Red: eight or more consecutive days without change in both statistics. Recovery from red starts with yellow on the first active day and returns to green after two consecutive active days. A single inactive day does not cancel green. Unknown: no visible dot when comparable consecutive observations cannot establish a status. Missing observations or decreases cannot establish inactivity. The indicator supports review, not proof of login or absence.

## Individual player activity
Each player profile displays the same current activity indicator before the player name. The individual 30-day calendar uses the shared guild calendar component with a single player row, identical split points/battles indicators, seven-day navigation and interactive daily details. Players without a guild are supported. Existing profile charts and history ribbons remain available.
