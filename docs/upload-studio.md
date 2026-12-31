# YouTube Studio work through the browser (upload, subtitles, translations, dubbed audio, music)

Moved out of CLAUDE.md on 2026-11-26 (v19) so agents read only what they need. Text unchanged.

## Uploading to YouTube (works, used for episode 1)

Claude's files live in a cloud workspace and the signed-in browser is on Trường's computer, so the file travels through this public repo:

1. Push the video, thumbnail and `subtitles.srt` to this repo.
2. In the built-in browser (signed in to Trường's personal Google account, the channel owner), open `https://studio.youtube.com` and confirm the channel ID, then `https://studio.youtube.com/channel/<channel ID>/videos/upload?d=ud`. No `authuser` parameter here.
3. Run JavaScript in the page: `fetch()` the file from `https://raw.githubusercontent.com/ntxtruong/Why-It-Does-That/<branch>/media/<file>`, wrap it in a `File`, put it in a `DataTransfer`, assign to `input[type=file][name=Filedata]`, dispatch a `change` event.
4. Same trick for the thumbnail (`ytcp-thumbnail-uploader input[type=file]`) and for subtitles (`#captions-file-loader`, after choosing "upload file" with timing).
5. Title and description: focus the `#textbox` (`ytcp-video-title #textbox`, `ytcp-video-description #textbox`), select its contents with a DOM range, then `document.execCommand('insertText', false, text)`; line breaks survive and the dialog registers the change.
6. Tags (`#tags-container #text-input`, under "Hiện thêm"): focus, type the comma-separated list, then press Enter; without Enter nothing becomes a chip. The channel's upload defaults already supply Unlisted, category Education, language English, "not made for kids", a short description and five tags; "altered content" still has to be answered (No).
7. End screen (step 2, "Màn hình kết thúc" → "Thêm"): click the template card "1 video, 1 đăng ký". Its elements start 20 s before the end; select each row in the timeline and type the start time into the first time field of the options panel (minute:second:frame, then Enter) so they begin with the end card. The video element lands on the bottom left: drag it with synthetic `mousedown` / `mousemove` / `mouseup` on its `.edit-overlay` to where the end card is empty. `#save-button` saves.
8. The file inputs for a large file: fetch with a stream reader into chunks and report progress on `window`, then poll; an 86 MB file took about 20 s to fetch.

When the pane is emulated at 1280×900 its screenshots come back scaled into a corner, so read state and click through JavaScript there rather than by screenshot coordinates.

Channel images are set the same way from `Customization → Profile` (`ytcp-profile-image-upload` and `ytcp-banner-upload` file inputs).

Known limits: files over 100 MB cannot be pushed to GitHub; release-asset URLs are not readable from the page (no CORS), raw and Pages URLs are; files sent through the chat must be under about 30 MB; the Google Drive connector cannot take binary files.

## Music in the YouTube Studio editor (learned on episode 1)

Editor: `https://studio.youtube.com/video/<video ID>/editor` → "Âm thanh". Tabs: "Tất cả bản nhạc" (filters: genre, mood, duration, "Không cần ghi công") and "Thư viện của bạn" (tracks Trường hearted).

- "Thêm" on a row puts the track on the timeline at the playhead (0:00 after a fresh load). Drag the chip to move it, drag an edge to trim; trimming the left edge starts the track part-way in. A segment cannot run past the end of the video.
- Loudness: the "⋮" on a timeline track → slider `tp-yt-paper-slider[aria-label="Mức kết hợp"]` (1–100, default 100; lower is quieter music). Set `value`, then dispatch `immediate-value-change`, `value-change`, `change`. Do not confuse it with the player's own volume slider (`aria-label="âm lượng"`).
- Read the state instead of guessing from pixels: `document.querySelector('ytve-audioswap-timeline').polymerController.currentAudioswapSegments` (start and end in ms, `trackOffsetMillis`, `mixLevel`); `.publishedAudioswaps` shows what is saved.
- Unsaved edits vanish when the page navigates or the browser pane closes. Opening another URL reuses the same tab, so never browse elsewhere while edits are staged.
- When the pane is small the timeline rows fall outside the viewport: emulate 1280×900, do the work, then return to the desktop preset. Synthetic `mousedown` / `mousemove` / `mouseup` events with page coordinates drag the markers reliably; pixels per second = marker width ÷ segment length.
- Trường may be working in the same pane at the same moment. Re-read the state before every change and do not overwrite what he just set.
- Saving cannot be undone (the fallback is a re-upload under a new link), so it happens only on his word.
- Saving opens "Xác nhận thay đổi" with a checkbox ("Tôi xác nhận rằng những thay đổi này là vĩnh viễn") that must be ticked before the confirm button enables; a JavaScript `.click()` on the button does nothing, use real clicks. While the edit processes, end screen and cards are greyed out on the details page.
- Visibility: the rule "Claude never makes a video public" stands unless Trường asks in chat; he did for episode 2 (2026-10-15), episodes 3–5 (2026-10-29) and episodes 6–8 (2026-11-02).

## Lessons from the 2026-10-29 upload run (episodes 3–5)

- Keep the Claude desktop window visible during uploads. When it is minimised or covered, `document.visibilityState` is `hidden`, timers are throttled, scripts with `setTimeout` waits time out after 45 s and dialog steps get lost. Check `visibilityState` before a long sequence.
- Start the video fetch-and-inject as a fire-and-forget async job (progress on `window.__up`) and poll in separate short calls. One long script that awaited the whole fetch timed out, and a retry created a duplicate upload; navigating away mid-upload leaves "Quá trình tải lên bị gián đoạn" stubs that only Trường can delete.
- Thumbnail A/B: in the upload dialog, the "Thử nghiệm A/B" button under Hình thu nhỏ → chip "Chỉ hình thu nhỏ" → three file inputs (`image/jpeg,image/png`) → "Thiết lập thử nghiệm". Upload all three `epNN-thumb-*.png` variants there.
- Subtitle file pickers: override `HTMLInputElement.prototype.click` to capture the file input instead of opening the native picker, then set `files` and dispatch `change`.
- If the English subtitle step is skipped, YouTube's auto captions appear as the English track; replace them via "Chỉnh sửa phụ đề" → "⋮" → "Tải tệp lên" → with timing, then "Xuất bản".
- Translations go in `/video/<id>/translations` → "Thêm ngôn ngữ" → pick the language (zh-Hant is "Tiếng Trung (Phồn thể)"; the dialog title capitalises it "Phồn Thể", so match case-insensitively). One dialog holds title and description; pressing "Thêm" under "Phụ đề thủ công" asks "Lưu và tiếp tục?" ("Lưu nội dung thay đổi" saves title/description), then the usual subtitle upload and "Xuất bản". All of this works from JavaScript; titles and descriptions come straight from `epNN/tr_output.json`.
- Audio editor: JS `.click()` on a track's "Thêm" does nothing; use a real click on the + that appears on hover. Clicks can register seconds late, so after one click wait and read `currentAudioswapSegments` before clicking again (repeat clicks added duplicate segments). Each new segment lands at 0:00 regardless of the playhead. To lay out back-to-back segments: drag the second marker body right with synthetic mousedown/mousemove/mouseup until it stops at the video end, then drag the first marker's right handle (the 8 px `ytve-audio-track-marker` after the body) left to where the second begins. Mix level: click the marker's `ytcp-icon-button[aria-label="Thao tác khác"]` from JS, then set the single `tp-yt-paper-slider[aria-label="Mức kết hợp"]`. A track longer than the video (e.g. 7:08) needs only one segment.
- The library search: click the filter field, choose "Tìm kiếm", type the title in the "Giá trị" box and "Áp dụng". The same title can appear twice with different track IDs; check "Thông tin về giấy phép" in the marker menu.
- End screen time fields: the first edit after the template is applied often does not stick. Select the element row in the timeline, type into the start field, Enter, Tab, and confirm by moving the playhead past the new start time (the bars redraw only then). Screenshots of the emulated 1280×900 pane can be stale; trust `find`/DOM values.

## Lessons from the 2026-11-02 upload run (episodes 6–8, built-in browser)

- An upload saved while "Kiểm tra" was still running (the Short) stayed a draft ("Video này đang ở trạng thái nháp"); reopen it with "Chỉnh sửa bản nháp", step to visibility and save again. Check the content list for drafts before moving on.
- Translations page: the whole add-language cycle works as one batch (add language → fill title/description from `tr_output.json` → "Thêm" under "Phụ đề thủ công" → "Lưu nội dung thay đổi" → upload file with timing → "Xuất bản"); a Short's dialog has no thumbnail row, so the subtitle "Thêm" sits one row higher.
- Studio Editor music: the library list holds 100 rows per filter set; to find a track longer than about 4 minutes add the "Thời lượng" filter (a `ytcp-range-slider`, set its first `tp-yt-paper-slider` value to 3 → "5:00+"). To lay out two segments: trim the second track's right handle to the needed length, drag its body to the video end, then trim the first track's right handle; read `currentAudioswapSegments` after each drag (one px ≈ 0.5 s at default zoom).
- When the desktop app window is covered, `document.visibilityState` is `hidden` and Studio dialogs and dropdowns stop rendering; menus still exist in the DOM and can be driven by clicking their `tp-yt-paper-item`s inside the opened `tp-yt-paper-dialog`.
- Channel name/description translation saves can fail silently; hook `XMLHttpRequest`/`fetch` for `update_channel_page_settings` and read `titleUpdateStatus` / `descriptionUpdateStatus`.

## Lessons from the 2026-11-11 upload run (Shorts 22–24, Claude in Chrome)

- Related video can be set inside the upload dialog (step "Các thành phần của video" → "Video có liên quan" → "Thêm"); the picker's search box ignores typing, so scroll its list to the bottom and JS-`click()` the `ytcp-entity-card` whose `.title` matches exactly (a real click works only if the card is on screen).
- EN subtitles in the upload dialog: the "Tải tệp lên" option is a `<button>` inside `ytve-captions-edit`; a plain `.click()` does nothing but dispatching pointerdown/mousedown/pointerup/mouseup/click on it works. "Tiếp tục" (timed file) and "Xuất bản" accept JS clicks. With the file-input `click` override, all 7 translations per Short ran as one background JS job (~70 s per video) on the translations page, with a tiny screenshot every 10 s to keep the tab live.
- Pressing "Lưu" while "Đang kiểm tra" runs opens "Chúng tôi vẫn đang kiểm tra…"; choose "Quay lại" (real click), wait for "Đã kiểm tra xong", then save.
- Trường's Chrome window was 500×466; `resize_window` to 1024×720 worked (1280×900 was refused as off-screen) and made the audio editor usable. In the editor, `mixLevel` in `currentAudioswapSegments` is a fraction (0.15 = slider 15).

## Lessons from the 2026-11-13 upload run (Shorts 25–27, Claude in Chrome)

- The whole upload dialog (file, title, description, playlist, tags, altered=No, Related video, EN subtitles, step to Unlisted) ran as one background JS job per video (`__run` pattern, ~40 s) after a navigation to `/videos/upload?d=ud`; helpers must be redefined after every navigation. Wait for "Đã kiểm tra xong" (2–4 min) before `#done-button`.
- Take tags from `youtube-metadata.md`, never retype them; tag chips are removed by clicking the chip's delete icon (one per call, the list re-renders).
- One of 21 subtitle uploads (ep 27, Indonesian) silently missed; the translations table showed "–" in the Phụ đề column. Fixed by clicking the language row → subtitle "Thêm" → upload. Always re-read the table after the job.
- Chrome viewport was 1208×599 even after resize; the editor's audio list, filters and Save worked with real clicks at that size.

## Lessons from the 2026-11-26 agent batch: upload and dubbed audio (moved from CLAUDE.md)

- Upload 2026-11-26: the library filter "Không cần ghi công" showed its chip but the list still held CC-BY tracks (Kevin MacLeod: Investigations, Carefree, Fluffing a Duck, Local Elevator, Hall of the Mountain King…). Always open "⋮ → Thông tin về giấy phép" on the added track and confirm "Không cần ghi công" BEFORE saving; if a CC-BY track was saved, add the credit line to the description. Playlist "Animals Explained" created Unlisted at ep 55. Whole batch (6 uploads + 42 translations + 6 music saves) took ~45 min with `__full(ep)` (stored in localStorage `__wid_full`) and `__doMany` per video after a real navigation.
- Dubbed audio (Trường 2026-11-26, "Âm thanh" column on the translations page; research only, no change to published videos): YouTube auto-dubbing is NOT offered to this channel (no toggle in Upload defaults → Advanced), but manual multi-language audio IS ("Âm thanh → Thêm → Chọn tệp" per language). `tools/dub.py <lang>` voices the translated SRT with Kokoro + misaki (`pip install "misaki[ja,zh]"`) for **ja** (jf_alpha) and **zh-Hant** (zf_xiaobei, Mandarin), places lines on the English timings, speeds up to fit (ep 55 needed ×1.25), lays the SFX under it; samples `ep55/dub.ja.mp3`, `dub.zh-Hant.mp3` sent to Trường to listen. No free voice here for vi, th, ko, id, fil (Kokoro lacks them; Piper install blocked; Hugging Face blocked). Wait for his verdict before adding dubs to new videos.
- Dub verdict (Trường 2026-11-26): ja and zh voices "ổn" → from the next videos add Japanese and Chinese (Mandarin, on the zh-Hant language row) dubbed tracks at upload with `tools/dub.py` (not on existing videos). Other languages: free models download from the sherpa-onnx GitHub release `tts-models` (reachable here): Thai `vits-mms-tha` (runs in sherpa-onnx; Meta MMS licence is CC BY-NC), Indonesian `vits-piper-id_ID-news_tts-medium`, Vietnamese `vits-piper-vi_VN-vais1000-medium`, Korean `vits-mimic3-ko_KO-kss_low` (low quality). Piper/mimic3 need an espeak frontend the sherpa wheel lacks: `tools/dubvoices/piper_espeak.py` phonemizes with `phonemizer` + `espeakng_loader` and runs the onnx directly. No Filipino voice. Samples (3 lines of ep 55, −16 LUFS) sent to Trường; wait for his verdict per language.
- Dub round 2 (Trường: "tạm thời dùng thêm indo và thái nhưng giảm tông giọng hoặc mix giọng, tiếng việt có giọng khác không"): Thai and Indonesian are single-speaker models, so no voice mix; samples pitched down 2 semitones with `rubberband=pitch=0.89:formant=preserved`. Vietnamese alternatives from the same release: `vits-piper-vi_VN-25hours_single-low` and `vits-piper-vi_VN-vivos-x_low` (65 speakers, `sid` input; `tools/dubvoices/vi_voices.py` ranks them by pitch: male 33, 38; female 63, 20). Samples sent; waiting for his pick. Paid/free-tier cloud options (Azure F0 0.5 M chars/month, all 5 languages incl. fil) are blocked from the workspace; would need GitHub Actions with repo secrets.
- Vietnamese voice mix (Trường: "mix giọng việt để lấy tông dễ nghe hơn"): `tools/dubvoices/vi_mix.py` blends rows of the vivos model's speaker table `emb_g.weight` [65×512] (needs `pip install onnx`) into rows 0–2 of a copy, synthesized with noise_scale 0.5 / noise_w 0.6 for a steadier tone: nu_mix (63+20), nam_mix (33+38), nu_am (0.65·63 + 0.35·33). Samples sent; waiting for his pick.

## Lessons from the 2026-11-18 Claude in Chrome session (eps 31–44 check)

- Screenshots time out ("Page.captureScreenshot timed out") on a tab after many navigations or when a dialog is open; JS reads of the DOM still work. A fresh tab from `tabs_create_mcp` takes screenshots again. Do not close tabs of the session group: closing one dropped the whole tab group twice (`tabs_context_mcp` with `createIfEmpty` then makes a new one); leave extra tabs open.
- Tool output containing URLs, `location.href` with a query string or some attribute strings can come back as "[BLOCKED: Cookie/query string data]"; return short JSON of names and numbers instead.
- Translations page: rows are `ytgn-video-translation-row`; a real click on the language-name button opens the dialog, its "Thêm" under subtitles is `#language-details-text-button-subtitles` (fire pointerdown/mousedown/pointerup/mouseup/click events), then `#choose-upload-file`, then "Tiếp tục" in "Chọn loại tệp phụ đề" (timed is preselected). Patch `HTMLInputElement.prototype.click` to record the `captions-file-loader` input instead of opening the native picker, fetch the `.srt` from raw.githubusercontent.com, set `input.files` from a `DataTransfer` (a `File` WITHOUT a MIME type; with `application/x-subrip` Studio answered "Không thể phân tích cú pháp"), dispatch `change`, wait until the editor text contains the last cue, wait 1.5 s more, then click `#publish-button` (clicking it earlier gives "Không thể xuất bản phụ đề trống"). About 15 s per language; keep one tool call under ~40 s (3 languages of a long video is the limit before the 45 s timeout).
- Audio editor: after clicking "Âm thanh" the library filter works with real clicks only: click the search box, "Không cần ghi công" (appears at about 238,428), click the box again, "Tâm trạng" (379,324), tick the mood checkbox (x 347; Thư thái y 391, Tươi sáng y 455), "Áp dụng" (459,522). Track rows then show title, mood and length; the row's `#add-track-button` adds it for the whole video; segment `mixLevel` is set through the options menu slider as before. "Lưu" needs a first click that only closes the options menu and a second that opens "Xác nhận thay đổi"; tick `#confirm-checkbox` with a real click and press "Xác nhận thay đổi". `publishedAudioswaps` shows the new track only after about 30 s and a reload.
- Related video on the details page: the picker is `ytcp-shorts-content-links-picker`; the small icon to its right REMOVES the link, so click its text trigger `#linked-video-editor-link` instead, wait until the dialog is visible (cards exist in the DOM even when it is closed), JS-click the visible `ytcp-entity-card` with the exact title, then real-click `#save`. Long videos are listed first.
- Studio Analytics errors out ("Rất tiếc, đã xảy ra lỗi") when its URL is loaded directly; open the Studio channel page and click "Thông tin chi tiết" in the left navigation, then the "Nội dung" tab.


## Lessons from the 2026-11-25 upload run (eps 45–52, Claude in Chrome)

- The whole upload dialog ran as one background JS job per video (`__run`: fetch from raw.githubusercontent → `Filedata`, title/description by `execCommand('insertText')`, thumbnail input, playlist checkbox + "Xong", "Hiện thêm", tags + Enter keydown, altered=No, Related video, EN subtitles, step to Unlisted). To start the next upload without navigating (which wipes the helpers), close the "Đã đăng video" dialog and use "Tạo" → "Tải video lên".
- `#done-button` while checks run opens "Chúng tôi vẫn đang kiểm tra…" (Vẫn xuất bản / Đã hiểu); press "Đã hiểu" and wait for "Đã kiểm tra xong" (2–5 min per video).
- Translations: "Thêm ngôn ngữ" → language item opens `ytgn-language-dialog`; fill its two `#textbox` (title, description), fire events on `#language-details-text-button-subtitles`, answer "Lưu và tiếp tục?" with `#confirm-button`, then `#choose-upload-file` → "Tiếp tục" → feed the .srt → `#publish-button`. ~15 s per language, all 7 in one background job. Keep helper code in `localStorage` and `eval` it after each navigation. Row label is "Tiếng Trung (Phồn Thể)" (capital T); match case-insensitively.
- End screen in the upload dialog: template card 1 at about (346,235) in a 1362-wide viewport; type start times into the first field; the editor remembered the video-element position from the previous video.
- Music: filters reset on every editor load; "Không cần ghi công" then "Tìm kiếm" with the track name works with real clicks. `#add-track-button` adds for the whole video; "⋮" at the right end of the chip, slider to 15, Lưu twice, tick, "Xác nhận thay đổi".
- Trường's Chrome window shrank mid-run (614 px wide); `resize_window` 1024×720 was accepted, 1280+ refused.

## Lessons from the 2026-11-26 Chrome upload of ep 61 (fresh browser profile, no localStorage helpers)

- Order matters: add music in the editor BEFORE the dubbed audio. After the ja / zh-Hant audio is published ("Đang xử lý..."), the editor's "Âm thanh" row is disabled with a tooltip until processing ends.
- Dub dialog: `#language-details-text-button-audio` → `ytcp-button#upload-button` ("Chọn tệp"; capture the file input with the `HTMLInputElement.prototype.click` override) → set `files` (File type `audio/mpeg`) + `change` → `ytcp-button#publish-button`. Closing the language dialog then shows "Lưu và tiếp tục?": real click on "Lưu nội dung thay đổi".
- The Filipino row is "Tiếng Philippines"; the language picker holds 238 `tp-yt-paper-item`s in the DOM, find by exact text.
- Upload defaults already add 5 tag chips; add the episode's tags after them.

## Lessons from the 2026-12-23 upload (eps 75-77, built-in browser)

- Studio blocks `eval` (Trusted Types): define helpers as `window.*` functions. In-app navigation keeps them: `history.pushState({},'','/video/<id>/translations')` then dispatch a `popstate` event.
- Translations ran as one background job per video (11 languages, about 4 min); poll with calls under 45 s. The language picker says "Tiếng Trung (Phồn thể)", the row says "(Phồn Thể)".
- Dub dialog: after "Xuất bản", close the language dialog with its top-right X (its aria-label changes, so pick it by position) AND click "Lưu nội dung thay đổi". Opening another row without saving silently dropped one Japanese dub. Re-read the rows after a full reload: a dub in progress shows "Đang xử lý...", a missing one shows "–".
- Schedule on the details page: visibility box, expand "Lên lịch", triple-click the time field and type (check the field changed before going on), "Xong" twice, "Lưu". The default timezone is the computer's (GMT+7).

## 2026-12-25 run (9 videos, Claude in Chrome)
- Dubs from the translations page: row button → `#language-details-text-button-audio` → `ytcp-button#upload-button` (patch `HTMLInputElement.prototype.click` to catch the input, set an `audio/mpeg` File) → `#publish-button`; the X of the language dialog is `ytcp-icon-button[aria-label="Hủy"]`, then "Lưu nội dung thay đổi". About 25 s per track.
- Music: at a 1745x776 viewport the same real clicks work on every editor load (Âm thanh +, filter box, "Không cần ghi công", filter box, "Tâm trạng", "Thư thái", "Áp dụng", row +, licence dialog, Lưu, checkbox, confirm), about 1.5 min per video. The "no attribution" filter still lists some CC-BY tracks, so read the licence dialog each time.


## 2026-12-31 run (eps 86-88, Claude in Chrome)
- The dubbed-audio "Thêm" button stays disabled while a music edit is processing (under 2 min on a Short).
- Schedule date: open the date box, triple-click its field, type "31 thg 12, 2026", Enter; type the time, click "Múi giờ" to close the list, "Xong", "Lưu".
