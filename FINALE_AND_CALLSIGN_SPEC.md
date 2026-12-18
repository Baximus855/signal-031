# SIGNAL 031 - FINALE, AUDIO & CALLSIGN SPEC

1. Loading / Briefing Screen Music (Part VI)
   - Attempt audio.unlock() and start briefing ambient track on load.
   - Bind { once: true } pointerdown unlock on document so the first tap anywhere starts music immediately on mobile browsers.

2. Codec Victory Call (Pre-Choice Hinge)
   - Triggers when the final Spire/Hub comes online, before the Sever/Remain choice.
   - Metal Gear Solid green CRT Codec overlay with female officer portrait.
   - Announces global fronts revolting and denouncing their leaders, hailing the player (s031_callsign or fallback Commander) as supreme leader.
   - Feeds directly into the Sever vs. Remain decision.

3. Tap-to-Turn Comic-Book Credits
   - Capture 4 to 5 live tacCanvas WebP snapshots in memory during gameplay.
   - Render 4 to 5 tap-to-turn comic pages with halftone/ink borders, comic bursts (KAPOW!, BREACH!, ONLINE!), and bottom-margin asterisk credits (* Clayton Bax // ONYX Digital Intelligence // Signal 031).
   - Final comic page shows exit buttons: PLAY AGAIN, REPLAY ENDING, RETURN TO SIGNAL 031 HUB.
   - Remove the spoiler CONTINUE POST-CREDITS SCENE button and deduplicate the motto.

4. One-Time Hijacked Marvel-Style Stinger
   - Clicking any exit button saves pendingAction.
   - If localStorage.getItem('s031_stinger_seen') is unset: intercept exit -> black screen -> Red Alert warning (INITIATING UPLINK... CANNOT MAKE UPLINK) -> CRT static -> front door -> hallway -> Counterpart chair reveal.
   - Stretch final two Counterpart lines ("We've been waiting for you." then "You thought you were the only one...") to ~2.8s each, with a brief black dip at the doorway threshold.
   - On completion: set s031_stinger_seen = '1' and execute pendingAction.
   - Subsequent runs execute exit buttons immediately (with a small REPLAY INTERCEPT link in the corner).

5. Cross-Game Callsign (s031_callsign)
   - Stage 1 spectrogram overhaul adds "What would you like to be called?" input (plain text, max 16 chars) saved to localStorage.setItem('s031_callsign', name).
   - Parts I through VI read localStorage.getItem('s031_callsign') with fallback (Commander / Vesper).
