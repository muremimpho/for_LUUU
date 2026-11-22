# Apology website for Luyanda
Open `index.html` in a browser. There are 7 pages; the last one (`lastchance.html`) asks for one last chance and shows a reply on screen only (nothing is sent to anyone). No server needed.

- **Memory video:** `assets/videos/memory4.mp4` plays full screen, on a loop, by itself on the memories page (its still frame is `assets/images/memory4.jpg`).
- **Music:** a 60-second chorus clip (`assets/music.mp3`) starts when she presses "Open my heart" and carries on through the pages. There is no music button. The full song is kept as `assets/music-full.mp3`.
- **Wording:** edit the text directly in each HTML page. Make it yours and make it specific.

**Always starts at the first page:** opening any page directly (a bookmark, a shared link, a fresh tab) sends the visitor to `index.html` first. After that, they can move through the pages and refresh freely. Closing the tab resets it, so the next visit begins at the start again.

## Getting her answer by email (EmailJS)
The last page emails her answer to mpho@icloud.com using EmailJS template `template_ja0ur4x`.
1. The public key and Gmail service ID are already filled in at the top of `js/script.js`.
2. In the template's settings, set **To Email** to `{{to_email}}` (or type mpho@icloud.com).
3. Paste `emailjs-template-answer.html` into the template (Edit Content > code editor). It shows only her response and the time. Subject: `Luyanda answered: {{answer}}`.
4. Sending needs internet. If the file does not send when opened from your computer, put the site online and test there.
Until the public key and To Email are set, nothing is sent and the page tells her the answer did not reach you.

**If emails stop arriving:** open `index.html?debug` in the browser, go to the last page and press an answer. The line under her reply then shows EmailJS's exact error. Remove `?debug` (and close the tab) for the real thing.

## How the pages are put together
`index.html` is the outer page. It holds the music and shows the pages inside a frame, so the music keeps playing when she presses Next. The first page the visitor sees is `welcome.html`. Always open `index.html`; opening any other page directly sends the visitor to `index.html`.
