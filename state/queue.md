# Work queue

Open work carried between runs. The coordinator reads this first and updates it last. One line per item; tick `[x]` and keep ticked items for one run, then delete them.

## In progress

- [ ] 2026-12-17 run v20: eps 71 (ice crack), 72 (cat tongue), 73 (coin ridges) BUILT, reviews 7.5 / 7.5 / 7.5 (no P0), pushed at commit c1d96e28105c076010261d04d72128ca172d975d (branch claude/eps-71-73-179753599412934; use this SHA for raw URLs, files media/epNN-*-short.mp4, epNN/subtitles*.srt, epNN/dub.ja.mp3, dub.zh-Hant.mp3, epNN/youtube-metadata.md). NOT uploaded: Claude in Chrome disconnected mid-run (no Windsor tools in the session). To do per video: upload Unlisted, playlist (71 Kitchen Science, 72 Animals Explained, 73 Why Is It Designed Like That?), Related (71 ep 44, 72 ep 55, 73 ep 23), altered=No, EN subs + 10 translations, music, ja/zh-Hant dubs last, then schedule (finish + 3 h, +1 h apart). Also: dub status of eps 69/70; vidIQ at 5 credits until 2026-12-26 (Studio list showed ep 68-70 views 940 / ~766 / 1,288 on 12-17).

(none) 2026-12-15 run v20: same blocker (claude-in-chrome 0 browsers, no built-in browser tools, vidIQ 5 credits, resets 2026-12-26), nothing built; still to check when a browser exists: dub status of eps 69/70, then measure. 2026-12-10 run v20: same blocker (claude-in-chrome 0 browsers, no built-in browser tools, vidIQ 5 credits, resets 2026-12-26), nothing built. 2026-12-08 run v20: same blocker (claude-in-chrome 0 browsers, no built-in browser tools, vidIQ 5 credits, resets 2026-12-26), nothing built; eps 65-67 were finished and scheduled on 2026-12-05. 2026-12-03 run v20: same blocker again (claude-in-chrome 0 browsers, no built-in browser tools, vidIQ 5 credits, resets 2026-12-26), nothing built. 2026-12-01 run v20: no new Shorts built. Reason: no browser reachable (claude-in-chrome lists 0 browsers, no built-in browser tools) and vidIQ has 5 credits; new videos could not be finished (subs, translations, dubs, music), and 61–64 are already Public and still unfinished. Resume building when a browser is reachable.

## Waiting for browser finishing (step 10 of docs/runbook.md)

- [x] 2026-12-12 eps 68-70 (reviews 8 / 7.5 / 8) uploaded via the built-in browser, all items done (details, playlist, Related, EN + 10 subtitle tracks, music, ja/zh-Hant dubs). SCHEDULED for 12/12/2026 (GMT+7): ep68 ctptUmFhxnE 20:30, ep69 RIJfN6grNCU 21:30, ep70 BdINfjCpuj8 22:30. Check next run: dub status of ep69/ep70 (was 'Đang xử lý'), then measure.

- [x] DONE 2026-12-05 (scheduled 04:10/05:10/06:10 +07; ep67 dubs showed 'Dang xu ly' at finish: re-check ja/zh published) 2026-12-04 eps 65-67 built (reviews 8.0 / 7.5 / 7.5), pushed at commit 58464648, uploaded PRIVATE via Windsor (worked first try): ep65 GXUyP3_6-kM, ep66 F_80Bmgin7A, ep67 uFAmXUTfiF4. To do per video: playlist, Related, altered=No, EN subs + 10 translations (tr_output.json, subtitles.*.srt), music, ja/zh-Hant dubs (last), then schedule (finish time + 3 h, 1 h apart). Built-in browser (mcp__remote-devices__Claude_Browser__*) reached Studio on 2026-12-04.

- [ ] (see Other for ep61 leftovers) ep61 https://youtube.com/shorts/av2Gxw-DZGA (id av2Gxw-DZGA, Unlisted, uploaded via Chrome 2026-11-26 ~15:04 UTC): done = title, description, tags, playlist Your Brain Is Tricking You, Related ep 52, altered=No, EN subtitles, 7 translations with subtitles, ja + zh-Hant dubbed audio published (showed "Đang xử lý" at ~15:20 UTC). STILL TO DO: music (editor Âm thanh is blocked while the dubs process: Studio says to wait), end screen not done, thumbnail not set. Re-check that the two dubs show published in the translations table.
(eps 55–60 were uploaded and finished in Claude in Chrome on 2026-11-26)

## Other

- [ ] 2026-11-27 run (v20): eps 62 (Yz9tCV5EEt0), 63 (F2kk3UrnBNc), 64 (u9uj7b_JPd4) uploaded Unlisted via the built-in browser (Windsor rate-limited 5x); done in Studio: details, Related, EN subtitles, 10-language translations (hi/ms/pl trial), music, ja + zh-Hant dubs submitted ("Dang xu ly" at ~10:00 +07; re-check they show published). Ep62 (review 7.5) SCHEDULED for 2026-11-27 12:50 (+07). Ep63 and ep64 NOT scheduled: last fix round after review 7.0 / 7.5 was never re-reviewed (needs >= 7.5): re-review, then schedule (+1 h apart). Still no end screen / thumbnail on eps 61-64. hi dub not built (needs listening test).
- [ ] ep61 leftovers also: music, end screen, thumbnail, verify dubs published.

- [ ] 2026-12-01: eps 61–64 are PUBLIC (scheduled by Trường): the 'schedule 63/64' item is moot. Browser finishing still open for 61–64: music (61), end screen, thumbnail, verify ja/zh dubs published. Needs any device with the Claude app/Chrome open.

- 2026-12-05 (Friday, Chrome ext): ep61 music added (Spring In My Step, 'Không cần ghi công' confirmed, mix 16, saved; processing, re-check 'publishedAudioswaps'/dubs still published). ja + zh-Hant dubs verified 'Đã xuất bản' on eps 61-64. End screen: not available for Shorts (Studio editor row greyed, no section on details page) -> N/A for 61-64. Thumbnail: Shorts have no custom-thumbnail upload on desktop Studio -> N/A. Items for 61-64 closed.
