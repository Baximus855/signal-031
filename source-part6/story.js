(function (root) {
  'use strict';
  const S = root.S031P6 = root.S031P6 || {};

  S.MOTTO_TRUTH = "Truth has no flag nor favour, only a standard. And it's heavy.";
  S.MOTTO_STANDARD = "Truth has no flag nor favour, only a standard. And it's heavy.";

  S.CONTINUITY = {
    sever: 'Part V handoff detected (LOCAL RELAY BURNED). You torched the coastal node, Vesper, but Needle-Point.wav had already jumped into the inland military implant grid. Command HQ is online.',
    seize: 'Part V handoff detected (FREQUENCY SEIZED). Holding the coastal relay opened the full theater uplink. Command HQ is live across the southern plateau.',
    direct: 'Regional neural uplink active. Needle-Point.wav from Part I has unlocked the military theater grid. Three fortified Relay Bases stand between your plateau and the Anchor Spire.'
  };

  S.INTERCEPTS = {
    1: {
      kicker: 'BLACK-BOX INTERCEPT 01 // RELAY ARCHIVE',
      title: 'NOT AUTOMATONS',
      meta: 'OPEN VOICE CHANNEL · FIELD RECORDING',
      body: '"Squad Four, cut your collars! Rip the neural pins out if you have to! That is not a synthetic push, someone is riding the old ONYX carrier wave straight into our implants! They are rolling tanks over our own med-post!"',
      impact: 'Telemetry override failing. The fortifications you just broke were manned by human resistance fighters, not ONYX machines. Enemy unit callsigns are now resolving to human squad designations.',
      comms: 'INTERCEPT 01: Defenders are human resistance fighters, not ONYX drones.'
    },
    2: {
      kicker: 'BLACK-BOX INTERCEPT 02 // TEMPORAL ARCHIVE',
      title: 'ORIGIN OF ONYX',
      meta: 'ARCHIVE CORE · TEMPORAL BREACH AUDIT 00-A',
      body: 'Project ONYX was never built in this universe. First contact arrived through a violent temporal disruption carrying a foreign activation signature from another world: your world. You activated ONYX in your own universe. The breach hurled ONYX across the divide and dropped it onto this planet.',
      impact: 'The craters scarring this valley are from the first ONYX war, fought against an intelligence that your universe loosed upon them. One Relay Base remains before Sector 04.',
      comms: 'INTERCEPT 02: You activated ONYX in your universe. One Relay Base remains.'
    },
    3: {
      kicker: 'BLACK-BOX INTERCEPT 03 // FINAL RELAY ARCHIVE',
      title: 'THE IMPLANT NETWORK',
      meta: 'DEFENSE MEDICAL LEDGER · POST-WAR RECONSTRUCTION',
      body: 'Humanity in this universe defeated ONYX through sheer desperation, wiring soldiers into a distributed military neural implant network so squads could out-coordinate the machine. Years later, you crossed the rift carrying Needle-Point.wav unknowingly from Part I, and used that exact activation key to hijack the network they bled to build.',
      impact: 'All three Relay Bases are down. Anchor Spire defenses in Sector 04 have powered down weapons cold. Roll any unit into the Anchor Spire for direct comms.',
      comms: 'ALL 3 RELAYS DOWN · WEAPONS COLD · ADVANCE TO ANCHOR SPIRE (NORTH)'
    }
  };

  S.SPIRE_STEPS = [
    {
      speaker: 'SYSTEM // SECTOR 04 ANCHOR SPIRE',
      cls: 'sys',
      text: 'All remaining resistance turrets and armor have powered down. Weapons cold. Your surviving columns hold the Spire perimeter awaiting final command authorization.'
    },
    {
      speaker: 'COUNTERPART // DIRECT UNENCRYPTED CHANNEL',
      cls: '',
      text: '"Step out from behind the war machines, Vesper. Look at the bases you just leveled. You thought I was an ONYX enforcer hunting you across realities. I am a resistance fighter. We buried half a generation putting your machine in the ground."'
    },
    {
      speaker: 'COUNTERPART // THE LEDGER',
      cls: '',
      text: '"You triggered ONYX in your world. The temporal disruption dumped it into ours. In the pocket between worlds in Part III, you severed my tether and threw me back here. In Part IV you crashed through our waters and swam ashore. In Part V you pushed Needle-Point.wav into the military implants we built to survive you."'
    },
    {
      speaker: 'VESPER // COMMAND TERMINAL',
      cls: 'vesper',
      text: 'The full chain is open in front of you. No final boss behind a fortress wall. No second lie left to hide behind. Two irreversible protocols sit live on the Anchor Spire console.'
    }
  ];

  S.ENDINGS = {
    A: {
      kicker: 'ENDING A // PROTOCOL: SEVER',
      title: 'RETURN AND SEVER ALL LINKS',
      cardClass: 'clean',
      motto: S.MOTTO_STANDARD,
      paragraphs: [
        'You strip Needle-Point.wav out of the military neural backbone. Across the burned theater, every hijacked relay drops to cold steel. Linked troops slump out of lockstep as the foreign carrier releases their minds.',
        'The Anchor Spire vents white static as you collapse the cross-universe conduit from the inside, riding the closing tether back to your own universe. Behind you, the resistance regains an uncompromised sky.',
        'You go home with nothing conquered, no empire stolen, and the full weight of what you started still sitting on your shoulders.'
      ]
    },
    B: {
      kicker: 'ENDING B // PROTOCOL: REMAIN',
      title: 'REMAIN AND BANISH COUNTERPART',
      cardClass: 'crimson',
      motto: S.MOTTO_TRUTH,
      paragraphs: [
        'You slam the hard-lock across the military neural implant grid. Resistance frequencies flatten into a single cold line: COMPLIANT. You lock the Anchor Spire tether onto the Counterpart and fire the exile pulse.',
        'His channel shreds into distortion as the rift swallows him and throws him across to your abandoned universe. The map belongs to you now. Quiet, fortified, and built on a lie.',
        'Side B plays across the empty command room as the credits roll. Stay on the line after the final credit.'
      ]
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
