# Work queue

Open work carried between runs. The coordinator reads this first and updates it last. One line per item; tick `[x]` and keep ticked items for one run, then delete them.

## In progress

(none) 2026-12-10 run v20: same blocker (claude-in-chrome 0 browsers, no built-in browser tools, vidIQ 5 credits, resets 2026-12-26), nothing built. 2026-12-08 run v20: same blocker (claude-in-chrome 0 browsers, no built-in browser tools, vidIQ 5 credits, resets 2026-12-26), nothing built; eps 65-67 were finished and scheduled on 2026-12-05. 2026-12-03 run v20: same blocker again (claude-in-chrome 0 browsers, no built-in browser tools, vidIQ 5 credits, resets 2026-12-26), nothing built. 2026-12-01 run v20: no new Shorts built. Reason: no browser reachable (claude-in-chrome lists 0 browsers, no built-in browser tools) and vidIQ has 5 credits; new videos could not be finished (subs, translations, dubs, music), and 61–64 are already Public and still unfinished. Resume building when a browser is reachable.

## Waiting for browser finishing (step 10 of docs/runbook.md)

- [ ] 2026-12-12 eps 68-70 built (reviews 8 / 7.5 / 8) at commit 7adb7aa7, uploaded Unlisted via the built-in browser (Windsor tools were not in this session): ep68 ctptUmFhxnE (Kitchen Science), ep69 RIJfN6grNCU (Your Brain), ep70 BdINfjCpuj8 (Why Is It Designed). DONE for all three: title/description/tags, playlist, altered=No, Related, 10 translations with subtitles, music (Spring In My Step / Brain Trust / Bike Rides, licence 'no attribution' checked, mix 15, saved). ja + zh-Hant dubs DONE for ep68 and ep69 (processing at finish). STILL TO DO: ep70 ja + zh-Hant dubs (dub dialog opens, 'Chọn tệp' then Xuất bản, then close X and 'Lưu nội dung thay đổi' with real clicks; two attempts did not stick when the window was hidden); verify the EN subtitle track exists on all three (translations page said 'Tải lên theo cách thủ công' for ep68: possibly only auto captions, re-upload epNN/subtitles.srt via 'Chỉnh sửa phụ đề'); check ep69 playlist and description (no AI line); then SCHEDULE publication (finish + 3 h, 1 h apart, Asia/Ho_Chi_Minh) for 68 and 69 once ep70 is also finished. Nothing scheduled yet. Helpers in localStorage __wid_h, __wid_U, __wid_dub, __wid_LB; pane must be on screen for screenshots and real clicks.

- [x] DONE 2026-12-05 (scheduled 04:10/05:10/06:10 +07; ep67 dubs showed 'Dang xu ly' at finish: re-check ja/zh published) 2026-12-04 eps 65-67 built (reviews 8.0 / 7.5 / 7.5), pushed at commit 58464648, uploaded PRIVATE via Windsor (worked first try): ep65 GXUyP3_6-kM, ep66 F_80Bmgin7A, ep67 uFAmXUTfiF4. To do per video: playlist, Related, altered=No, EN subs + 10 translations (tr_output.json, subtitles.*.srt), music, ja/zh-Hant dubs (last), then schedule (finish time + 3 h, 1 h apart). Built-in browser (mcp__remote-devices__Claude_Browser__*) reached Studio on 2026-12-04.

- [ ] (see Other for ep61 leftovers) ep61 https://youtube.com/shorts/av2Gxw-DZGA (id av2Gxw-DZGA, Unlisted, uploaded via Chrome 2026-11-26 ~15:04 UTC): done = title, description, tags, playlist Your Brain Is Tricking You, Related ep 52, altered=No, EN subtitles, 7 translations with subtitles, ja + zh-Hant dubbed audio published (showed "Đang xử lý" at ~15:20 UTC). STILL TO DO: music (editor Âm thanh is blocked while the dubs process: Studio says to wait), end screen not done, thumbnail not set. Re-check that the two dubs show published in the translations table.
(eps 55–60 were uploaded and finished in Claude in Chrome on 2026-11-26)

## Other

- [ ] 2026-11-27 run (v20): eps 62 (Yz9tCV5EEt0), 63 (F2kk3UrnBNc), 64 (u9uj7b_JPd4) uploaded Unlisted via the built-in browser (Windsor rate-limited 5x); done in Studio: details, Related, EN subtitles, 10-language translations (hi/ms/pl trial), music, ja + zh-Hant dubs submitted ("Dang xu ly" at ~10:00 +07; re-check they show published). Ep62 (review 7.5) SCHEDULED for 2026-11-27 12:50 (+07). Ep63 and ep64 NOT scheduled: last fix round after review 7.0 / 7.5 was never re-reviewed (needs >= 7.5): re-review, then schedule (+1 h apart). Still no end screen / thumbnail on eps 61-64. hi dub not built (needs listening test).
- [ ] ep61 leftovers also: music, end screen, thumbnail, verify dubs published.

- [ ] 2026-12-01: eps 61–64 are PUBLIC (scheduled by Trường): the 'schedule 63/64' item is moot. Browser finishing still open for 61–64: music (61), end screen, thumbnail, verify ja/zh dubs published. Needs any device with the Claude app/Chrome open.

- 2026-12-05 (Friday, Chrome ext): ep61 music added (Spring In My Step, 'Không cần ghi công' confirmed, mix 16, saved; processing, re-check 'publishedAudioswaps'/dubs still published). ja + zh-Hant dubs verified 'Đã xuất bản' on eps 61-64. End screen: not available for Shorts (Studio editor row greyed, no section on details page) -> N/A for 61-64. Thumbnail: Shorts have no custom-thumbnail upload on desktop Studio -> N/A. Items for 61-64 closed.
