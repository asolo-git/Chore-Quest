# Chore Quest

Chore Quest is a two-player chore game. Each weekday you roll to split two chores, on Saturday the dice deal out the big clean, and every week ends in a showdown where a big enough lead wins a prize.

Scores are kept in a Google Sheet called **Chore Quest Data**, so both phones see the same board.

## One-time setup: turn on the website

In this repo on GitHub, go to **Settings > Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, pick **main** and **/ (root)**, and click **Save**. After a minute the game is live at https://asolo-git.github.io/chore-quest/

## One-time setup: connect the sheet

1. Open the **Chore Quest Data** sheet in Google Sheets.
2. Go to **Extensions > Apps Script**. Delete what's there and paste in everything from [`apps-script/Code.gs`](apps-script/Code.gs). Save.
3. Click **Deploy > New deployment**. Choose the type **Web app**, set **Execute as: Me** and **Who has access: Anyone**, then click **Deploy**. Approve the permissions Google asks for.
4. Copy the **Web app URL** (it ends in `/exec`).
5. In this repo, open `index.html`, find `const SHEET_API_URL="";` and paste the URL between the quotes. Commit the change.

GitHub Pages updates in a minute or two. The status line at the top of the page says **Synced** once it's connected.

Anyone who has the web app URL can read and change the scores. The URL is in this public repo, so keep this sheet for chore scores only.

## Files

- `index.html` is the whole game.
- `apps-script/Code.gs` is the small script that lets the page read and write the sheet.
