# Delay Beacon

Delay Beacon helps recording studios spot late mix revisions, notify the next person in the handoff, and measure how many follow-ups those alerts save.

## Run locally

With Node.js 22 or later and npm installed, run these commands from the project directory:

```sh
npm ci
npm start
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173). Press `Ctrl+C` in the terminal to stop the server.

The dashboard opens in **Demo studio**. Choose **Demo studio → Switch to live pilot** to start with an empty queue. The two workspaces are saved separately in this browser’s local storage. Clearing site data removes both workspaces.

## Run the one-day experiment

1. Select **Add revision** and enter the track, artist, version, next person, and local deadline.
2. Keep the dashboard open. Revisions are flagged **Due soon** within 30 minutes of the deadline and **Delayed** once the deadline is reached.
3. Select **Alert**, copy the message, and send it through your usual channel. Select **Mark as sent** to log it. The dashboard does not send messages automatically.
4. Open the entry in **Alert log**. Check **Follow-up avoided** only if the recipient confirms the alert saved them from asking for an update.
5. When the mix arrives, select the track, check **Delivered**, and save. Review **Alerts sent** and **Follow-ups avoided** at the end of the day. Both counts use the alert’s send date in local time.

## Test the $39 pilot

Open **Pilot teams** to invite three studio teams. Select each team to copy the invitation, record its response, and capture objections in the team’s own words. Payment status is tracked manually.

Vote code: `VA-02371`

## Tests

Run `npm test` to check deadline transitions and daily alert counts.

## License

The original code is released under the [MIT License](License.md). Bundled assets have separate terms: [Inter](inter-LICENSE.txt), [Lucide](lucide-LICENSE.txt), and [Unsplash photographs](https://unsplash.com/license).
