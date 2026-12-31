# Game day: how it should work

The expected behavior of the schedule, RSVPs, headcounts, results, stats and Player of the Match. Each rule
says which automated test checks it, so a change that breaks one shows up as a red check before anyone can
publish it. If you change how game day works on purpose, update this page and the tests in the same change.

**Tests:** `[browser]` = `tests/e2e/game-day.spec.js` and the other `tests/e2e/*.spec.js` (Playwright, demo
mode, phone and desktop) · `[db]` = `supabase/tests/games.test.sql`, `potm.test.sql`, `session_asks.test.sql` and `session_notify.test.sql` ·
`[unit]` = `tests/unit/game-day.test.js`, `games.test.js`, `results.test.js`, `keepers.test.js`, `roster.test.js`. How to run them: see the Tests section of
`CLAUDE.md`.

## 1. RSVPs and the headcount

| Rule | Checked by |
|---|---|
| Players answer IN, MAYBE or OUT for themselves; the headcount updates right away and after a reload. | `[browser]` |
| The soonest game without a result is the **Next game** card at the top of Schedule, with the game page's spots (smaller), its shortage or **Full team**, and the player's answer. It appears once; tapping its opponent, date or **Details** opens the game. Each later upcoming game shows how many are in and can be answered inside its card, with the details link separate from the answer buttons. The offers to add the app and turn on notifications come after the cards at the top, before the list. | `[browser]` |
| A shortage is one line, the same everywhere (`shortageText()`): "Need 2 more, including a girl", "Need 2 more girls", "Need 2 more", or "Need 8, including 3 girls" when nobody's in. It's the larger of the two shortages (players, girls on the field). On the Next game card and a game's own page it's calm grey until 48 hours before kickoff (Eastern), then red **Short**. Later games on Schedule show it only within those 48 hours, in red. A game with no time yet counts until the end of its day. A full team says **Full team**; a game with a score shows no shortage. | `[unit]` `[browser]` |
| A game's page has two boxes. The dark game card: date and time, the field number (no address; **Directions** opens it), the jersey (captains tap **Change**), Directions and Add to calendar, your own answer, and the captain row. **Who's coming**: the spots, one headline, then In, Not in yet and Out tabs. Nothing repeats what the spots or badges already show. | `[browser]` |
| The spots are the field: one goal, the girls' minimum as spots only girls fill, the rest open to anyone (so at most 4 guys plus a guy in goal). Everyone past them is **+N bench**, a count only. Any number can say they'll play GK (two often share goal); the first takes the goal, a guy first, and the rest count like anyone else, so volunteering never puts someone on the bench. With no volunteer the goal shows ? and the box says **No goalie yet**. The spots always leave as many empty as the shortage says. | `[unit]` `[browser]` |
| Who's coming shows people as initials badges coloured like the Team page, short names ("Jordan R.", "You" for yourself), with GK and Susp tags. **In** splits Girls and Guys; **Not in yet** has Maybe, No reply and Can sub; **Out** has Out and Unavailable. Empty rows are hidden. The key ("Not on the site yet", and "Tap a name to answer for them" for captains) shows only when it applies. | `[browser]` |
| On a game's page, **I'll play GK** (once you're IN) has no note; the goalie rule is on Field Rules. | `[browser]` |
| Played games on Schedule are a short list: result, opponent, date and score. A game moves there as soon as its result is saved, even on the day it was played. Each row opens the game, is at least 44px tall and says Won, Lost or Draw for screen readers. A past game without a saved score says **No result yet** instead. | `[browser]` |
| On Schedule, the next game's session stays open, and so does the one before it when it's in the same season. Older sessions and earlier seasons fold under **Past sessions**, so a new season's first session doesn't sit on top of last season's games. | `[browser]` |
| Players can't answer, change or take back anyone else's RSVP. Captains can answer for anyone, including roster names who haven't joined. | `[db]` |
| Playing teammates without an answer are **No reply**; available subs are **Subs**; unavailable teammates have a separate **Unavailable** group and receive no sub requests. Explicit game answers still count. | `[unit]` |
| A girl marked GK doesn't count toward the girls on the field (she can't be one of them while she's in goal). | `[unit]` |
| In Who's coming, girls' badges are lime whether or not they've joined. A dashed ring separately means not joined, explained in the key and in text for screen readers. | `[browser]` |
| The game is short when IN is under the minimum players or girls on the field (8 and 3 unless captains change them). | `[unit]` |
| Players off the roster (removed, or roster names who joined under their own account) aren't counted. | `[unit]` |
| A roster name's RSVPs, stat lines and Player of the Match votes move to the account that picks it, and go back to the grey card if a captain unlinks that pick (`supabase/tests/unlink.test.sql`). | `[db]` |
| A red card sits the player out the next game with a result after it, and only that one. Blue cards never do. | `[unit]` |

## 2. Games and results

| Rule | Checked by |
|---|---|
| Only captains add, change or delete games, and enter results and stat lines. | `[db]` |
| A season runs November to April (session 1 Nov–Dec, 2 Jan–Feb, 3 Mar–Apr) and is filed under the year it starts in. It's shown as both years, "2026–27 · Session 2", on Schedule, game pages, Stats and Dues, and in the note on dues payments. The line under **Jive Turkeys** at the top of every screen is the current session (section 6), the same way. | `[unit]` `[browser]` |
| A captain's new games (Add game, Import) start on the session captains are asking about ahead; otherwise the newest session on the schedule while it has games to come, else the one after it. With no games at all, it's the session today is in, the same as the current session (section 6). Captains can pick another season or session. | `[unit]` `[browser]` |
| A game's time can be **TBD**: on Add game and Edit game, **Time TBD** clears the time (tapping it again puts it back, and picking a time turns it off). Import does the same for a row with no time ("Ready · Time TBD"). Until a time is set, Schedule and the game's page say **Time TBD**, Remind team and Call for subs say "(time TBD)", Add to calendar makes it an all-day event, and no automatic reminder goes out (section 5). On a day with other games it comes after them. Players can answer as usual. A played game whose time was never set shows just its date. | `[browser]` `[unit]` |
| A captain's result shows on the game and in Stats. | `[browser]` |
| On a game before kickoff, a captain's own answer comes first and their tools after it: **Call for subs** leads (lime when we're short), then **Remind team** and **More**, which holds **Enter result** (plain, in case the game's time is wrong), **Edit game** and **Delete game**. Once the game has started, Enter result leads, also on a page left open since before kickoff. | `[unit]` `[browser]` |
| A played game's page leads with the result (the score at the top; the Result card lists who played, scored, assisted and was carded, without repeating it), then Player of the Match, then **Who said they were in**, folded (tap to open). The vote reminder on Schedule opens it at the vote. | `[browser]` |
| A result saves whole or not at all: the score, stat lines and fill-ins together (`save_game_result()`). If it doesn't go through, the captain is told why and keeps what they entered. | `[db]` `[browser]` |
| Our score adds up the players' and fill-ins' goals until a captain changes it; men stop at two goals. | `[unit]` `[browser]` |
| **Keepers** come first on Enter result: who was in goal the 1st and 2nd half, picked from the players marked as played and the fill-ins, or Nobody recorded. A game with no keeper yet suggests whoever said "I'll play GK" and played ("From 'I'll play GK'"): one volunteer gets both halves; with two, the one Who's coming puts in goal (a guy first) takes the 1st half. Nothing is saved until Save result. A keeper always counts as played; marking them Didn't play, or removing a fill-in keeper, takes them out of goal. | `[unit]` `[browser]` `[db]` |
| Each half has an **Against** counter, with − and + like goals. The two halves always add up to the other team's score: setting one fills in the other, and changing the score keeps the 1st half (lowered if needed). When the other team scored 0, both are 0; otherwise they start as **Not sure** ("?") until a captain sets one, and **Not sure** puts them back. A half at 0 is a **Clean sheet**. The 1st half can't be more than the final score. | `[unit]` `[browser]` `[db]` |
| A played game's Result card tags the keeper **GK · 1st half**, **GK · 2nd half** or **GK · both halves**, plus **Clean sheet** when every half they kept was clean (**Clean 2nd half** when one of two was). Fill-in keepers are tagged on that game only. | `[unit]` `[browser]` |
| **Goals against** are always saved, but show only when a captain turns on **Show goals against** in Team Settings (off to start), so nobody's goals let in are on display unless captains choose it: "N against" on the Result card, a GA column on the Goalkeepers card and "N against" in Legacy's "In goal" lines. Turning it on shows every game already entered; off hides them again. | `[browser]` `[db]` |
| Stats → Players has a **Goalkeepers** card under the leaderboard, for the season or session picked: halves in goal, clean halves and the record (W-L-D) in games they kept goal for at least one half (a split game counts for both keepers). Legacy has **Halves in goal** and **Clean sheets (halves)** leaders (never goals-against leaders), an "In goal" line on each keeper's career and a GK (halves) column by session. Clean sheets count by half, so a game where the other team never scored is 2. When nobody was sure how the goals split, keepers still get the halves and the record, someone in goal both halves gets the whole score against, and that game's clean sheets and split goals against are left out. Fill-ins never count. | `[unit]` `[browser]` |
| Deleting a game takes its RSVPs, stat lines, votes and fill-ins with it, and nothing else. | `[db]` |
| The record counts wins, losses, draws and goals from games with a result only, overall, per season and session, and per opponent. | `[unit]` |
| The leaderboard and career stats add up games played, goals, assists, cards and Player of the Match awards. | `[unit]` |
| Stats shows the full season/session labels in Standings and full names in the Player leaderboard. On small phones, the standings labels sit above the record numbers so words stay readable. Season and session filters appear under the tabs, except on Legacy, which always covers every season. Standings leave out seasons and sessions with no games played yet, and the all-time record's goals stay on one line. | `[browser]` |

## 3. Player of the Match

| Rule | Checked by |
|---|---|
| Players who played vote for a teammate who played (roster names included), never themselves, and only as themselves. | `[db]` |
| Players who still have a vote to cast see a slim white reminder row on Schedule, with a trophy, score, opponent and closing time. Tapping anywhere on the row opens the game at the vote. Players who didn't play that game see one line on its voting card: "Only players from this game vote." | `[browser]` |
| A vote can be changed until voting closes. | `[browser]` `[db]` |
| The voting card keeps the opponent and game date beside the choices, including when the vote reminder on Schedule opens it and after voting closes. | `[browser]` |
| Candidate names, **Change vote** and **Cancel** have touch areas at least 44px tall. Names wrap on narrow phones, and the choices keep their selected, disabled and keyboard-focus states in both award modes. | `[browser]` |
| Voting opens when the result is posted and closes after the team's window (12 hours unless changed). After that, votes can't be cast, changed or taken back, and the buttons go away. | `[db]` `[browser]` |
| The most votes wins each award; ties share it. | `[unit]` `[db]` |
| Notifications and the winners post: see section 7 of `docs/chat.md`. | |
| Team Settings choices save when tapped; typed fields save after a short pause, on blur or Enter, and when leaving Settings (including browser Back). Saves run in order so a slower earlier save can't replace the latest choice. Failed edits stay available when returning to Settings, with an unsaved status and **Retry saving** until they succeed. | `[unit]` `[browser]` |

## 4. Importing a league schedule

| Rule | Checked by |
|---|---|
| Date, time, field and opponent columns are found by name, in `.xlsx` and `.csv` files, below any title rows. | `[unit]` |
| Original league PDFs and spreadsheet grids with dates across the top and times down the side use the numbered team key to find only Jive Turkeys games and name opponents. Empty weeks, separate fields, repeated Saturday/Sunday headers and doubleheaders keep their dates and times. A missing team key, a scanned PDF or a PDF that won't open (damaged or password-protected) explains the problem in plain words and allows manual entry. PDFs are read in the browser. | `[unit]` `[browser]` |
| A grid title such as **SESSION II 2026** supplies its calendar year; **2026–27** supplies the season. Explicit column years still win. If all imported dates belong to one session, the preview selects that season/session and explains any change; captains can adjust them before confirming. | `[unit]` `[browser]` |
| A league sheet with Home and Away columns keeps only Jive Turkeys games, with the other team as the opponent. If our name isn't in it at all, every game is kept. | `[unit]` |
| Without headers, each cell's role is guessed from what it looks like. | `[unit]` |
| A date with no time gets no time (not 12:00 AM). | `[unit]` |
| Dot-separated times (`7.30 PM`, `8.10p`) keep their minutes, Excel-style dates (`15-Oct-26`, `6-Nov`, `Jan-8`) are recognized, and a numeric field number before the date in a headerless spreadsheet never becomes a game in 1900. | `[unit]` |
| A date with no year takes it from the season being imported: November and December are its first year, January to April the next ("Sat Jan 2" or "1/2" in 2026–27 is January 2, 2027, in a `.csv` too). A year in the sheet always wins, and so does a spreadsheet's own date cell. | `[unit]` `[browser]` |

## 5. Game reminders

A timer (`pg_cron`, every 5 minutes, `game_reminders_tick()`) sends them through `notify-chat`; the database writes
the words and picks who gets each one (`game_reminder_targets`).

| Rule | Checked by |
|---|---|
| A set time before kickoff (6 hours unless captains change it in Team Settings, or turn reminders off), Playing teammates who haven't answered get "Are you in?": "Sat 7:30 PM vs Ball Busters. You haven't answered yet." (no field number: there are only two). Tapping it opens the game. | `[db]` `[unit]` |
| When we're short then, only teammates **Available to sub** who haven't said IN or OUT get "Can you sub?", with the day, time and opponent and the shortage worded like the game page ("Sat 7:30 PM vs Ball Busters. We need 2 more, including a girl.", "… We need 2 more girls."). Once the open spots are full, only girls are asked, as in Call for subs: another guy would sit on the bench. If someone drops out later, up to kickoff, it goes out then. | `[db]` `[unit]` |
| The headcount behind it is the site's: a girl in goal doesn't count toward the girls, roster names count, and captains' minimums apply. | `[db]` |
| Each goes out once per game; none after kickoff or once there's a result; never to players who turned **Game alerts** off. | `[db]` |
| Kickoff times are read the way captains type them ("19:00", "7:00 PM", "7pm"), in Eastern time; a game with no time gets no reminder. | `[db]` |

## 6. "Playing session N?"

Each session keeps its own list of who's playing (`session_roster`); a new session's list starts as a copy of
everyone's status, and players confirm theirs. Captains can ask ahead (`session_asks`), before the league sends
the schedule or while this session still has games left.

| Rule | Checked by |
|---|---|
| The current session is the next game's. Between sessions (no game coming up), it's the next session captains asked about; otherwise the latest game's. With no games on the schedule at all, it's the session today is in: November and December are the season's session 1, January and February session 2, March and April session 3, and May to October the coming season's session 1 (so January 2027 is 2026–27 · Session 2, never 2027–28's). The site and the database agree (`currentSession()`, `roster_current_session()`; `sessionOf()`, `roster_session_of()`). | `[unit]` `[db]` |
| Once a session's games are all played, nothing else is on the schedule (and captains aren't asking about the next one) and it has run its course, it's over and keeps its list, and so its dues. It has run its course when its games cover three weeks or more (four weekly games), it had a game in its last month (December for session 1, February for 2, April for 3), or the calendar has moved past it. Until then an empty schedule only means the league hasn't posted the rest of its games yet (say, the day after its first game): it isn't over, status changes still count for it, and **Add game** and **Import** start on it. A session that's over keeps its list: status changes (My Profile, Team page), new players, new roster names and anyone taken off the team don't change it. They change everyone's status right now, which the next session's list starts from when its first game is on the schedule or captains ask. The Dues page still opens on it, and captains correct it with **Change who was on session N**, like any past session. My Profile, your own **Change** on the Team page and captains' player options say status changes count from the next session. The site and the database agree (`openSession()`, `sessionRanItsCourse()`, `roster_open_session()`). | `[unit]` `[db]` `[browser]` |
| A game has been played once its score is posted, or once its day is over (Eastern in the database). The current session's question is asked until its first game is played, directly under the Next game card and before the Player of the Match vote reminder, so its answers show on a phone's first screen. It stays its own card: answering the game doesn't answer it. | `[browser]` |
| Only captains ask about a later session, from the Team page, with its first game's date. They can change the date or stop asking until its first game; asking about a session that's over or has started is refused. Asking starts its list (everyone's status, nobody answered). | `[db]` `[browser]` |
| While this session has games left, players see the later session's question under the Next game card, with its start date and how many are in. Their answer goes into that session's list only: this session's list and dues, and their status right now, don't change. Once answered it shrinks to their answer, the start date and how many are in, with **Change**. | `[db]` `[browser]` |
| Before a player answers, **Playing** has a lime outline on white as a suggestion; only a saved answer has a filled lime button. This applies to the current session, a question asked ahead and the between-sessions card. Answer buttons stack below 360px. | `[browser]` |
| Players are asked one session at a time: the first they haven't answered, else the latest one asked. | `[unit]` `[browser]` |
| Until it starts, a session asked about ahead keeps up with today's statuses for anyone who hasn't answered it, adds new players and takes off anyone removed, even after captains tap **Stop asking**. Explicit answers stay saved. Future dues and game headcounts use this current list. That isn't recorded as a dues change; answers are. | `[db]` `[unit]` `[browser]` |
| A player taken off the team is off the session asked about even if they'd answered. Added back, they're on it again, following their status, and asked again. | `[db]` `[unit]` |
| Opening the site refreshes any future list saved before stopped questions kept following today's roster. Dues waits for that refresh before reading the lists, including when opened directly; if the refresh fails, dues asks the player to retry instead of showing an old split. It keeps explicit answers and past-session lists, doesn't apply future answers to today's statuses, and doesn't reopen the question. Asking again keeps those answers too. | `[db]` `[unit]` `[browser]` |
| An answer given for a roster name ahead (by a captain) goes with the name: the new player who picks it has that answer, not a fresh "still to answer". Undoing the pick gives the name its answer back and puts the account back on the list, still to answer. | `[db]` `[unit]` |
| Between sessions, the question is the **Next up** card at the top of Schedule, with the answers so far (playing, women, available subs, unavailable, still to answer). Each player counts once there and in a question asked ahead's "N in": a roster name someone picked keeps its entry on the session's list (so **Unlink** can give it back), but only their account's entry counts, as in dues and headcounts (`sessionTally()`). Status changes made then (My Profile, Team page) count for that session, not the one that just ended. | `[unit]` `[db]` `[browser]` |
| When an asked session becomes the current one, the answers given ahead become everyone's status right now, once, without being recorded again as dues changes. Its list is checked first (statuses of anyone still to answer, new players, anyone removed). Both happen even if captains stopped asking before its schedule went up. | `[db]` `[unit]` |
| The Team page lists everyone in groups by status: **Playing** (with how many women), **Available to sub** and **Unavailable**, so rows don't repeat a status. Roster names who haven't joined are in their group with dashed initials and **Not joined yet**. Each row has the name (with **You** or **Captain**), position and year joined, and message and call buttons. **On the field** comes first, then the list. It shows where Playing and Available to sub players like to play; Unavailable players aren't on it, and come back when their status changes. | `[browser]` |
| On the Team page captains see the same list as players; tapping a player opens their options: status, **Make captain** and **Remove** (or **Edit** for a roster name who hasn't joined). Keyboard focus enters the options and Tab stays inside until they close. Your own row has **Change** for your status. | `[browser]` |
| Captains see how many have answered and who hasn't on the Team page, under **Who's playing**, a card per session being asked (the one about to start, marked **Up next**, and one asked about ahead, marked **Asked ahead**, with **Change date** and **See all answers**) with its start date, "N of M answered" and a bar, and who hasn't answered as name chips ("You" for yourself, dashed for roster names). While the session about to start is still being answered, the session asked ahead shows a few initials and "Waiting on N" until tapped. Tapping a name asks about just that teammate, with Playing, Available to sub and Unavailable as big buttons (no dropdown, so phones don't zoom in) and the status they're down as outlined: for the session about to start it's their status right now; for a session asked ahead it goes in that session's list only. Captains can answer for anyone, roster names included; between sessions that session is the current one, so a captain's answer (a tapped name or **See all answers**) is that player's status right now, as when tapping a status on the Team page. Players don't see those cards. | `[browser]` |
| Answers stop once the session's first game is played: as soon as its score is posted on game day, or when the day is over. The question doesn't come back that afternoon as **Next up**, even with nothing else on the schedule, and captains no longer see who hasn't answered (`sessionStarted()`, `roster_session_started()`). | `[unit]` `[db]` `[browser]` |

**Notifications** (under **Game alerts**, through `notify-chat`; the database writes the words and picks who gets
each one, `session_ask_targets()`). A session starts on its first game's date once the schedule is up, else on
the date captains gave.

| Rule | Checked by |
|---|---|
| When captains ask about a session, everyone on its list gets "Playing session N?" with when it starts ("Session 2 starts Sat, Jan 3."); not the captain who asked. Tapping it opens Schedule. Changing the date, or stopping and asking again, doesn't send it again. | `[db]` `[unit]` |
| At noon (Eastern) a week before a session starts, anyone asked who hasn't answered gets a reminder (the same, plus "You haven't answered yet."): whenever the question is open, whether captains asked ahead or it opened on its own once the schedule was up. A timer (`pg_cron`, every 5 minutes, `session_asks_tick()`) sends it. | `[db]` |
| If the question opens later than that, the reminder goes at the next chance between noon and 9 PM, at least a day after the "captains asked" one, and never on the first game's day. | `[db]` |
| Each goes out once per session, only to players on the team who kept **Game alerts** on, never to anyone taken off the team or not yet in with the team code. Nothing once the first game is played. | `[db]` |
