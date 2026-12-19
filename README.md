# FOE-Data by Vorilo

Documentation version 0.3 - Validated Brisgard baseline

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
- Dashboard, player rankings and guild overview use data/players-baseline.json.
- Guild overview and member lists are calculated from the player baseline: 2,818 guilds, 8,985 guild members and 10,313 players without a guild.
- Historical activity and player-profile guild history retain the earlier sample datasets.
- Guild totals sum known individual player statistics; they are not official guild points.
- Daily activity from the new baseline requires a second comparable measurement.

## Architecture
- Private FOE-Data-Database repository: collection, validation, SQLite storage and export.
- GitHub Actions: manual validated imports.
- Public FOE-Data repository: selected normalized statistics and static website.
- Safari Userscripts on iPad: passive capture of received JSON responses during manual navigation.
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
- No visitor export or download functionality.
