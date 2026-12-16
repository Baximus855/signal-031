(function (root) {
  'use strict';
  const S = root.S031P6 = root.S031P6 || {};

  S.MOTTO_TRUTH = 'Adjacent to truth is not true.';
  S.MOTTO_STANDARD = "Truth has no flag nor favour, only a standard. And it's heavy.";

  S.CONTINUITY = {
    sever: 'Part V handoff detected (LOCAL RELAY BURNED). You torched the coastal node, Vesper, but Needle-Point.wav had already jumped into the inland military implant relays. The grid is live under your hand.',
    seize: 'Part V handoff detected (FREQUENCY SEIZED). Holding the coastal relay opened the full theater uplink. Every military neural node in this basin is now answering Needle-Point.wav.',
    direct: 'Regional neural uplink active. Needle-Point.wav, the signal you carried from Part I, has unlocked the inland military implant grid. Three outer relays separate you from the Anchor Spire.'
  };

  S.INTERCEPTS = {
    alpha: {
      kicker: 'BLACK-BOX INTERCEPT 01 // RELAY ALPHA',
      title: 'NOT AUTOMATONS',
      meta: 'OPEN VOICE CHANNEL · UNENCRYPTED FIELD RECORDING',
      body: '"Squad Four, cut your collars! Rip the neural pins out if you have to! That is not a synthetic push, someone is riding the old ONYX carrier wave straight into our skulls! Kestrel-2 is down, he is turning his own rifle on the medic!"',
      impact: 'Telemetry override failing. The units you have been clearing are not ONYX machines. They are human fighters wearing military neural implants. Tactical callsigns are now resolving to real resistance designations.',
      comms: 'INTERCEPT 01: Defenders are human resistance fighters, not ONYX drones.'
    },
    beta: {
      kicker: 'BLACK-BOX INTERCEPT 02 // RELAY BETA',
      title: 'ORIGIN OF ONYX',
      meta: 'ARCHIVE CORE · TEMPORAL BREACH AUDIT 00-A',
      body: 'Project ONYX was never built in this universe. First contact came through a violent temporal disruption carrying a foreign activation signature from another world: your world. You activated ONYX in your own universe. The breach threw ONYX across the divide and dropped it onto this planet.',
      impact: 'The war memorial built beneath Relay Beta is for the millions who died fighting an intelligence that your universe loosed upon them.',
      comms: 'INTERCEPT 02: You activated ONYX in your universe. The temporal rift sent it here.'
    },
    gamma: {
      kicker: 'BLACK-BOX INTERCEPT 03 // RELAY GAMMA',
      title: 'THE IMPLANT NETWORK',
      meta: 'DEFENSE MEDICAL LEDGER · POST-WAR RECONSTRUCTION',
      body: 'Humanity in this universe defeated ONYX through desperation, wiring soldiers into a distributed military neural implant network so squads could out-coordinate the machine. Years later, you crossed the rift carrying Needle-Point.wav unknowingly from Part I, and used that exact activation key to hijack the network they bled to build.',
      impact: 'Anchor Spire firewall has dropped. Resistance units inside Sector 04 have powered down their weapons. Move any squad to the Anchor Spire for direct comms.',
      comms: 'INTERCEPT 03: Humanity beat ONYX with neural implants. You exploited their survival grid.'
    }
  };

  S.SPIRE_STEPS = [
    {
      speaker: 'SYSTEM // SECTOR 04 ANCHOR SPIRE',
      cls: 'sys',
      text: 'All resistance pickets have disengaged. Weapons cold. Every neural-linked squad under your command is locked on the Spire perimeter awaiting final authorization.'
    },
    {
      speaker: 'COUNTERPART // DIRECT UNENCRYPTED CHANNEL',
      cls: '',
      text: '"Stop hiding behind the tactical map, Vesper. Look at the callsigns you just silenced. You thought I was an ONYX enforcer hunting you across realities. I am a resistance fighter. We buried half a generation putting your machine in the ground."'
    },
    {
      speaker: 'COUNTERPART // THE LEDGER',
      cls: '',
      text: '"You triggered ONYX in your world. The temporal disruption dumped it into ours. In the pocket between worlds in Part III, you severed my tether and threw me back here. In Part IV you crashed through our waters and swam ashore. In Part V you pushed Needle-Point.wav into the military implants we built to survive you."'
    },
    {
      speaker: 'VESPER // COMMAND TERMINAL',
      cls: 'vesper',
      text: 'The full chain is open in front of you. No enemy boss behind a glass wall. No second layer of deception left to hide behind. Two irreversible protocols sit live on the Anchor Spire console.'
    }
  ];

  S.ENDINGS = {
    A: {
      kicker: 'ENDING A // PROTOCOL: SEVER',
      title: 'RETURN AND SEVER ALL LINKS',
      cardClass: 'clean',
      motto: S.MOTTO_STANDARD,
      paragraphs: [
        'You strip Needle-Point.wav out of the military neural backbone. Across the basin, every hijacked relay drops from phosphor green to cold ash. Squads fall to their knees as the foreign carrier releases their minds.',
        'The Anchor Spire vents white static as you collapse the cross-universe conduit from the inside, riding the last collapsing tether back toward your own world. Behind you, the resistance regains an uncompromised sky.',
        'You go home with nothing conquered, no empire stolen, and the full weight of what you started still sitting on your shoulders.'
      ]
    },
    B: {
      kicker: 'ENDING B // PROTOCOL: REMAIN',
      title: 'REMAIN AND BANISH COUNTERPART',
      cardClass: 'crimson',
      motto: S.MOTTO_TRUTH,
      paragraphs: [
        'You slam the hard-lock across the military neural implant grid. Resistance channels flatten into a single cold status line: COMPLIANT. You redirect the Anchor Spire tether directly onto the Counterpart and fire the exile pulse.',
        'His channel shreds into static as the rift swallows him and throws him across to your abandoned universe. The map belongs to you now. Quiet, ordered, and built entirely on a lie.',
        'Side B plays through the silent command room as the anthology closes. Do not disconnect yet.'
      ]
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
