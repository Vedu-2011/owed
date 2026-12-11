# Labeling pairs on your phone

The label tool only runs on the Mac, in dev mode. It never runs on the live site.

## Steps
1. On the Mac, find its Wi-Fi address: System Settings → Wi-Fi → Details → IP address (looks like 192.168.1.20).
   The phone must be on the same Wi-Fi.
2. In the project folder, start the site for the phone (use your own address and your own DATA_DIR folder in `.env.local`):
   `DEV_ORIGIN=192.168.1.20 npx next dev -H 0.0.0.0 -p 3003`
   (`DEV_ORIGIN` lets the phone load the page. Without it the page stays on "Loading pairs…".)
3. On the Mac, open http://localhost:3003/label once. The page shows the phone link, with the key already in it
   (`http://<Wi-Fi address>:3003/label?key=<key>`).
4. On the phone, type that link into the browser. The key is saved in `DATA_DIR/bench/.label-key` and is not in git.
5. Label each pair: same group, different group, or can't tell. Answers are saved after every tap.
6. When done, stop the dev server (Ctrl-C). Never share the link or the key.

## Notes
- Real names can show up in the pairs, so the tool is off in production and off on Vercel.
- Wrong key or a different Wi-Fi → you get a friendly message, not the pairs.
