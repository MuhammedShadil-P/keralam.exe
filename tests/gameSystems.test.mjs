import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'silent',
});

try {
  const repMod = await vite.ssrLoadModule('/src/systems/reputation.ts');
  const rumorMod = await vite.ssrLoadModule('/src/systems/rumorEngine.ts');
  const questMod = await vite.ssrLoadModule('/src/systems/questEngine.ts');
  const economyMod = await vite.ssrLoadModule('/src/systems/economy.ts');
  const saveMod = await vite.ssrLoadModule('/src/systems/saveSystem.ts');
  const carromMod = await vite.ssrLoadModule('/src/systems/carromPhysics.ts');
  const collisionMod = await vite.ssrLoadModule('/src/systems/collision.ts');
  const storyMod = await vite.ssrLoadModule('/src/data/story.ts');
  const missionsMod = await vite.ssrLoadModule('/src/data/missions.ts');
  const dialogueMod = await vite.ssrLoadModule('/src/systems/dialogueEngine.ts');
  const dialogueDataMod = await vite.ssrLoadModule('/src/data/dialogue.ts');
  const npcsMod = await vite.ssrLoadModule('/src/data/npcs.ts');
  const serverMod = await vite.ssrLoadModule('/server/multiplayerServer.ts');

  test('Reputation bounds clamp strictly to 0..100 and trigger valid events', () => {
    assert.equal(repMod.clampReputationStat(-50, 0, 100), 0);
    assert.equal(repMod.clampReputationStat(180, 0, 100), 100);
    const res = repMod.applyReputationEvent(
      { reputation: 50, fame: 10, gossip: 5 },
      'parcel_delivered_clean',
    );
    assert.ok(res.stats.reputation > 50);
    assert.ok(res.stats.fame > 10);
  });

  test('Rumor engine never invents false events when nothing happened', () => {
    const clean = rumorMod.generateMorningHeadlines({
      dayNumber: 1,
      missionStage: 'not_started',
      hasDroppedParcelInRain: false,
      unpaidTeaCount: 0,
      teaPurchasedCount: 0,
      damageControlStage: 'inactive',
      discoveredClueIds: [],
      collectedItemIds: [],
    });
    assert.ok(clean.length >= 1);
    assert.equal(
      clean.some((h) => h.id.includes('dropped') || h.id.includes('loudspeaker')),
      false,
    );
  });

  test('Quest framework tracks acceptance, completion, abandon, and restart', () => {
    let qs = questMod.createInitialQuestStates();
    assert.equal(qs.tea_shop_parcel.status, 'available');

    const ctx = { hasSnackParcel: false, isBusActive: false };
    qs = questMod.evaluateQuestEvent(qs, { type: 'main_parcel_accepted' }, ctx).nextStates;
    assert.equal(qs.tea_shop_parcel.status, 'active');

    qs = questMod.evaluateQuestEvent(qs, { type: 'main_parcel_delivered' }, ctx).nextStates;
    assert.equal(qs.tea_shop_parcel.status, 'completed');

    qs = questMod.acceptQuest(qs, 'wrong_wedding_parcel');
    assert.equal(qs.wrong_wedding_parcel.status, 'active');
    qs = questMod.abandonQuest(qs, 'wrong_wedding_parcel');
    assert.equal(qs.wrong_wedding_parcel.status, 'available');
    qs = questMod.restartQuest(qs, 'wrong_wedding_parcel');
    assert.equal(qs.wrong_wedding_parcel.status, 'active');
  });

  test('Economy prevents insufficient cash spend and handles Kadam credit accurately', () => {
    const wallet = economyMod.createInitialWallet(20);
    const denied = economyMod.spendCash(wallet, 50, 'Expensive Item', 1, 'day');
    assert.equal(denied.ok, false);
    assert.equal(denied.wallet.currentMoney, 20);

    const allowed = economyMod.spendCash(wallet, 10, 'KSRTC Bus', 1, 'day');
    assert.equal(allowed.ok, true);
    assert.equal(allowed.wallet.currentMoney, 10);
    assert.equal(allowed.wallet.moneySpent, 10);
  });

  test('Save system rejects corrupted JSON and migrates valid v1/v2 payloads safely', () => {
    assert.equal(saveMod.parseAndMigrateSave('{invalid').status, 'corrupted');
    assert.equal(saveMod.parseAndMigrateSave('').status, 'missing');

    const v1 = saveMod.parseAndMigrateSave(
      JSON.stringify({ version: 1, money: 95, reputation: 40, fame: 15, gossip: 5 }),
    );
    assert.equal(v1.status, 'ok');
    assert.equal(v1.migratedFromV1, true);
    assert.equal(v1.data.version, 2);
    assert.equal(v1.data.wallet.currentMoney, 95);
    assert.deepEqual(v1.data.photos, []);
    assert.deepEqual(v1.data.ownedDecorIds, []);

    const settings = saveMod.sanitizeSettings({ soundVolume: 4.5, cameraSensitivity: -2, touchControls: 'on' });
    assert.equal(settings.soundVolume, 1);
    assert.equal(settings.cameraSensitivity, 0.4);
    assert.equal(settings.touchControls, 'on');
  });

  test('Carrom physics initializes 12+ pieces (coins, queen, striker) and steps moving striker cleanly', () => {
    const pieces = carromMod.createInitialCarromPieces();
    assert.ok(pieces.length >= 12);
    const striker = pieces.find((p) => p.kind === 'striker');
    assert.ok(striker);
    striker.vx = 0;
    striker.vy = -500;
    const step = carromMod.stepCarromPhysics(pieces, 0.016);
    assert.equal(step.anyMoving, true);
  });

  test('Player collision stops cleanly outside building box bounds', () => {
    const boxes = [{ id: 'shop', minX: 5, maxX: 12, minZ: -12, maxZ: -7 }];
    const resolved = collisionMod.resolvePlayerMovement(8, -7.05, 0.35, boxes, [], 55);
    assert.ok(resolved.z >= -6.66);
  });

  test('Six-chapter story data, Rashomon witness accounts, relationship tiers, festival readiness & save migration evaluate accurately', () => {
    assert.equal(storyMod.VELLIMALA_STORY_CHAPTERS.length, 6);
    assert.equal(storyMod.STORY_LORE_ITEMS.length, 4);
    assert.equal(storyMod.VILLAGE_WITNESS_ACCOUNTS.length, 6);
    assert.equal(storyMod.NPC_PROFILES.length, 15);
    assert.equal(storyMod.getNpcFriendshipTier(10), 'Stranger');
    assert.equal(storyMod.getNpcFriendshipTier(45), 'Acquaintance');
    assert.equal(storyMod.getNpcFriendshipTier(65), 'Friend');
    assert.equal(storyMod.getNpcFriendshipTier(85), 'Confidant');

    const studioPhoto = storyMod.STORY_LORE_ITEMS.find((i) => i.id === 'lore_studio_photo_1988');
    assert.ok(studioPhoto && studioPhoto.summary.includes('Madhavan'));

    const readiness = storyMod.computeFestivalReadiness({
      questStates: { parambu_messi_final: { status: 'completed' }, festival_mic_disaster: { status: 'completed' } },
      discoveredLoreCount: 2,
      festivalTasksCompleted: 1,
      carromWins: 1,
      footballGoalsScored: 1,
    });
    assert.ok(readiness >= 50);

    const ctx = {
      missionStage: 'completed',
      damageControlStage: 'inactive',
      weather: 'clear',
      timeOfDay: 'day',
      reputation: 20,
      fame: 10,
      gossip: 0,
      isPlayerWet: false,
      isPowerCutActive: false,
      talkCount: 0,
      storyChapter: 2,
      discoveredLoreIds: ['lore_studio_photo_1988'],
      npcTrust: 55,
    };
    assert.equal(
      dialogueMod.matchesCondition({ minChapter: 2, maxChapter: 2, requiresLoreIds: ['lore_studio_photo_1988'], minNpcTrust: 50 }, ctx),
      true,
    );
    assert.equal(
      dialogueMod.matchesCondition({ requiresLoreIds: ['lore_vayanashala_letter'] }, ctx),
      false,
    );

    const flagCtx = {
      ...ctx,
      storyFlags: ['helped_kunjuettan_parcel', 'secret_promise_kept'],
    };
    assert.equal(
      dialogueMod.matchesCondition(
        { requiresFlags: ['secret_promise_kept'], forbidsFlags: ['secret_truth_told'] },
        flagCtx,
      ),
      true,
    );
    assert.equal(
      dialogueMod.matchesCondition({ forbidsFlags: ['secret_promise_kept'] }, flagCtx),
      false,
    );
    assert.equal(
      dialogueMod.matchesCondition(
        { minChapter: 4, maxChapter: 4, requiresFlags: ['abandoned_an_errand'], maxReputation: 24 },
        { ...ctx, storyChapter: 4, reputation: 15, storyFlags: ['abandoned_an_errand'] },
      ),
      true,
    );
    assert.ok(storyMod.FLASHBACK_SEQUENCES.flashback_appan_photo.isFlashback);
    assert.ok(
      storyMod.NPC_PROFILES.every((p) => p.dailyRoutineSummary && p.personalHistory && p.hiddenSecret),
    );

    const issue = rumorMod.generateVillageNewspaper({
      dayNumber: 2,
      missionStage: 'completed',
      hasDroppedParcelInRain: false,
      unpaidTeaCount: 0,
      teaPurchasedCount: 3,
      damageControlStage: 'inactive',
      discoveredClueIds: [],
      collectedItemIds: [],
      storyFlags: ['shibu_promise_kept', 'velayudhan_rumor_relayed', 'panchayat_conflict_resolved'],
      completedQuestsCount: 4,
    });
    assert.ok(issue.leadHeadlineEn.includes('RAGHAVAN'));
    assert.ok(issue.columns.some((c) => c.detail.includes('Shibu praised a kept promise')));

    assert.equal(
      dialogueMod.matchesCondition(
        { requiresCompletedQuests: ['tea_shop_parcel'] },
        { ...ctx, completedQuests: ['tea_shop_parcel'] },
      ),
      true,
    );
    assert.equal(
      dialogueMod.matchesCondition(
        { requiresCompletedQuests: ['tea_shop_parcel'] },
        { ...ctx, completedQuests: [] },
      ),
      false,
    );

    const saved = saveMod.parseAndMigrateSave(
      JSON.stringify({
        version: 2,
        wallet: { currentMoney: 120 },
        reputation: 40,
        worldMemory: {
          storyChapter: 5,
          completedChapters: [1, 2, 3, 4],
          witnessIdsRecorded: ['witness_unni', 'witness_chandran', 'invalid_id'],
          storyFlags: [
            'helped_kunjuettan_parcel',
            'flashback_appan_complete',
            'shibu_promise_kept',
            'velayudhan_rumor_relayed',
            'panchayat_conflict_resolved',
            'fake_flag',
          ],
          disputeResolution: 'mediate_peace',
          hasBicycle: true,
        },
        npcTrust: { kunjuettan: 80, npc_shibu: 42 },
      }),
    );
    assert.equal(saved.status, 'ok');
    assert.equal(saved.data.worldMemory.storyChapter, 5);
    assert.deepEqual(saved.data.worldMemory.witnessIdsRecorded, ['witness_unni', 'witness_chandran']);
    assert.deepEqual(saved.data.worldMemory.storyFlags, [
      'helped_kunjuettan_parcel',
      'flashback_appan_complete',
      'shibu_promise_kept',
      'velayudhan_rumor_relayed',
      'panchayat_conflict_resolved',
    ]);
    assert.equal(saved.data.worldMemory.disputeResolution, 'mediate_peace');
    assert.equal(saved.data.worldMemory.hasBicycle, true);
    assert.equal(saved.data.npcTrust.kunjuettan, 80);
    assert.equal(saved.data.npcTrust.npc_shibu, 42);

    const revivedHeadlines = rumorMod.generateMorningHeadlines({
      dayNumber: 2,
      missionStage: 'completed',
      hasDroppedParcelInRain: false,
      unpaidTeaCount: 0,
      teaPurchasedCount: 3,
      damageControlStage: 'inactive',
      discoveredClueIds: [],
      collectedItemIds: [],
      witnessCount: 2,
      storyChapter: 2,
      vayanashalaPurpose: 'village_tea_cooperative',
    });
    assert.ok(revivedHeadlines.some((h) => h.id.includes('tea_revived')));
    assert.ok(revivedHeadlines.some((h) => h.id.includes('conflicting_memories')));
    assert.ok(revivedHeadlines.some((h) => h.id.includes('ch2_return_gossip')));
    assert.ok(revivedHeadlines.some((h) => h.id.includes('vayanashala_coop')));

    const ch2Cinema = storyMod.buildChapterCinematic(2);
    assert.equal(ch2Cinema.slides.length, 2);
    const coopEnd = storyMod.buildEndingCinematic('village_tea_cooperative', 80, 'mediate_peace', {
      witnessCount: 5,
      teaRevived: true,
      roshithReconnected: true,
      storyFlags: ['vaayanashala_reborn_community', 'koottukaran_confess_fear'],
    });
    assert.ok(coopEnd.slides[0].title.includes('CO-OP'));
    assert.ok(coopEnd.slides[1].englishLine.includes('Roshith'));
    assert.ok(coopEnd.slides[1].englishLine.includes('Shibu'));

    const qs2 = questMod.createInitialQuestStates();
    assert.ok(
      qs2.missing_biriyani_case &&
        qs2.newspaper_1998_mystery &&
        qs2.oru_pazhaya_koottukaran &&
        qs2.night_of_power_cut &&
        qs2.thirichu_varunna_vaayanashala,
    );
    const feastFollowup = missionsMod.QUEST_MAP.biriyani_feast_followup;
    assert.ok(feastFollowup.lockedIfFlags.includes('biriyani_exposed_publicly'));
    assert.ok(feastFollowup.unlockedByFlags.includes('biriyani_covered_quietly'));

    // Stage 6: All 5 playable childhood flashbacks + 4 earned endings + save persistence
    assert.equal(Object.keys(storyMod.FLASHBACK_SEQUENCES).length, 5);
    for (const seqKey of [
      'flashback_appan_photo',
      'flashback_football_turf',
      'flashback_chaya_rain',
      'flashback_festival_lights',
      'flashback_rainy_canal',
    ]) {
      const fb = storyMod.FLASHBACK_SEQUENCES[seqKey];
      assert.equal(fb.isFlashback, true);
      assert.equal(fb.slides.length, 2);
      assert.ok((fb.slides[1].choices?.length ?? 0) >= 2);
    }

    assert.equal(
      storyMod.evaluateEarnedEnding({
        reputation: 68,
        readiness: 82,
        discoveredLoreCount: 4,
        storyFlags: ['vaayanashala_reborn_community', 'tea_shop_revived', 'panchayat_conflict_resolved'],
        disputeResolution: 'mediate_peace',
        npcTrust: { kunjuettan: 80, npc_roshith: 42, npc_shibu: 45 },
        completedQuestsCount: 6,
      }),
      'village_legend',
    );
    assert.equal(
      storyMod.evaluateEarnedEnding({
        reputation: 34,
        readiness: 55,
        discoveredLoreCount: 3,
        storyFlags: ['newspaper_1998_veto_found', 'deduced_evidence_comparison'],
        disputeResolution: 'expose_publicly',
        npcTrust: { kunjuettan: 45, npc_saraswathi: 30, npc_panchayat_member: 14 },
        completedQuestsCount: 4,
      }),
      'truth',
    );
    assert.equal(
      storyMod.evaluateEarnedEnding({
        reputation: 35,
        readiness: 48,
        discoveredLoreCount: 1,
        storyFlags: ['koottukaran_confess_fear', 'shibu_promise_kept', 'tea_shop_revived'],
        disputeResolution: 'mediate_peace',
        npcTrust: { kunjuettan: 52, npc_shibu: 40, npc_roshith: 30 },
        completedQuestsCount: 3,
      }),
      'homecoming',
    );
    assert.equal(
      storyMod.evaluateEarnedEnding({
        reputation: 14,
        readiness: 30,
        discoveredLoreCount: 0,
        storyFlags: ['abandoned_an_errand'],
        disputeResolution: null,
        npcTrust: { kunjuettan: 24, npc_shibu: 18 },
        completedQuestsCount: 1,
      }),
      'forgotten',
    );

    const legendPaper = rumorMod.generateVillageNewspaper({
      dayNumber: 3,
      missionStage: 'completed',
      hasDroppedParcelInRain: false,
      unpaidTeaCount: 0,
      teaPurchasedCount: 3,
      damageControlStage: 'inactive',
      discoveredClueIds: [],
      collectedItemIds: [],
      storyChapter: 6,
      vayanashalaPurpose: 'heritage_library',
      earnedEnding: 'village_legend',
      storyFlags: ['vaayanashala_reborn_community'],
      completedQuestsCount: 5,
    });
    assert.ok(legendPaper.leadHeadlineEn.includes('VILLAGE LEGEND'));

    const savedEnding = saveMod.parseAndMigrateSave(
      JSON.stringify({
        version: 2,
        wallet: { currentMoney: 150 },
        reputation: 45,
        worldMemory: {
          storyChapter: 6,
          earnedEnding: 'truth',
          storyFlags: ['flashback_festival_complete', 'flashback_rainy_complete', 'bogus_flag'],
        },
      }),
    );
    assert.equal(savedEnding.status, 'ok');
    assert.equal(savedEnding.data.worldMemory.earnedEnding, 'truth');
    assert.deepEqual(savedEnding.data.worldMemory.storyFlags, [
      'flashback_festival_complete',
      'flashback_rainy_complete',
    ]);

    // Step 7: Cinematic presentation (Opening, 6 Chapter Intros, Dramatic Dialogue Framing, 3-Shot Endings)
    assert.equal(storyMod.OPENING_CINEMATIC.slides.length, 3);
    for (const slide of storyMod.OPENING_CINEMATIC.slides) {
      assert.ok(Array.isArray(slide.cameraDrift) && slide.cameraDrift.length === 3);
    }
    for (const ch of [1, 2, 3, 4, 5, 6]) {
      const chSeq = storyMod.buildChapterCinematic(ch);
      assert.ok(chSeq.slides.length >= 2, `Chapter ${ch} cinematic should have at least 2 camera shots`);
    }
    assert.equal(coopEnd.slides.length, 3);
    assert.equal(dialogueDataMod.DIALOGUE_NODES.story_ch5_truth_1.cameraFraming, 'dramatic_closeup');
    assert.ok(dialogueDataMod.DIALOGUE_NODES.story_ch5_truth_1.sceneMood?.includes('1998 TRUTH'));
    assert.equal(dialogueDataMod.DIALOGUE_NODES.shibu_koottukaran_1.cameraFraming, 'dramatic_closeup');

    // Step 8: Post-ending NPC reactions differ genuinely per earned ending
    const kunjNpc = npcsMod.NPCS.find((n) => n.id === 'kunjuettan');
    const saraswathiNpc = npcsMod.NPCS.find((n) => n.id === 'npc_saraswathi');
    const shibuNpc = npcsMod.NPCS.find((n) => n.id === 'npc_shibu');
    assert.equal(
      dialogueMod.selectConversationEntry(kunjNpc, {
        ...ctx,
        missionStage: 'not_started',
        storyChapter: 6,
        earnedEnding: 'village_legend',
      })?.entryNodeId,
      'kunjuettan_end_legend_1',
    );
    assert.equal(
      dialogueMod.selectConversationEntry(kunjNpc, { ...ctx, storyChapter: 6, earnedEnding: 'forgotten' })?.entryNodeId,
      'kunjuettan_end_forgotten_1',
    );
    assert.equal(
      dialogueMod.selectConversationEntry(saraswathiNpc, { ...ctx, storyChapter: 6, earnedEnding: 'truth' })?.entryNodeId,
      'saraswathi_end_truth_1',
    );
    assert.equal(
      dialogueMod.selectConversationEntry(saraswathiNpc, { ...ctx, storyChapter: 6, earnedEnding: 'homecoming' })?.entryNodeId,
      'saraswathi_end_harmony_1',
    );
    assert.equal(
      dialogueMod.selectConversationEntry(shibuNpc, { ...ctx, storyChapter: 6, earnedEnding: 'forgotten' })?.entryNodeId,
      'shibu_end_forgotten_1',
    );
  });

  test('Stage 7 Full Narrative Graph Integrity: NPCs, Dialogue Links, Quests, Flashbacks & Evidence', () => {
    const npcIds = new Set(npcsMod.NPCS.map((n) => n.id));
    assert.equal(npcsMod.NPCS.length, 15);
    assert.equal(storyMod.NPC_PROFILES.length, 15);
    for (const profile of storyMod.NPC_PROFILES) {
      assert.ok(npcIds.has(profile.npcId), `Profile ${profile.npcId} missing from NPCS`);
    }

    // Verify zero dangling dialogue node references across all NPCs and choices
    for (const npc of npcsMod.NPCS) {
      for (const rule of npc.conversations) {
        assert.ok(
          dialogueDataMod.DIALOGUE_NODES[rule.entryNodeId],
          `Dangling entryNodeId ${rule.entryNodeId} on ${npc.id}`,
        );
      }
    }
    for (const [nodeId, node] of Object.entries(dialogueDataMod.DIALOGUE_NODES)) {
      for (const choice of node.choices) {
        if (choice.nextNodeId !== null) {
          assert.ok(
            dialogueDataMod.DIALOGUE_NODES[choice.nextNodeId],
            `Dangling nextNodeId ${choice.nextNodeId} in ${nodeId}`,
          );
        }
      }
    }

    // Verify every quest has complete metadata and valid starting NPC
    assert.ok(missionsMod.QUEST_CATALOG.length >= 20);
    for (const q of missionsMod.QUEST_CATALOG) {
      assert.ok(q.title.length > 0 && q.description.length > 0 && q.objective.length > 0);
      assert.ok(npcIds.has(q.startingNpcId), `Quest ${q.id} references unknown startingNpcId ${q.startingNpcId}`);
    }

    // Verify Flashback Catalog & Evidence Cross-Check narrative data integrity
    assert.equal(storyMod.FLASHBACK_CATALOG.length, 5);
    for (const entry of storyMod.FLASHBACK_CATALOG) {
      assert.ok(storyMod.FLASHBACK_SEQUENCES[entry.id], `Missing FLASHBACK_SEQUENCES entry for ${entry.id}`);
    }
    assert.equal(storyMod.EVIDENCE_CROSS_CHECK_OPTIONS.filter((o) => o.isCorrect).length, 1);

    // Save fixes: playerPosition tuple import & Pre-Stage 5 earnedEnding auto-migration
    const tupleSave = saveMod.parseAndMigrateSave(
      JSON.stringify({
        version: 2,
        wallet: { currentMoney: 260 },
        reputation: 58,
        playerPosition: [9.0, 0, -4.4],
        playerYaw: 2.5,
        questStates: {
          tea_shop_parcel: { status: 'completed' },
          parambu_messi_final: { status: 'completed' },
          festival_mic_disaster: { status: 'completed' },
          thirichu_varunna_vaayanashala: { status: 'completed' },
        },
        worldMemory: {
          storyChapter: 6,
          vayanashalaPurpose: 'heritage_library',
          endingUnlocked: 'heritage_library',
          discoveredLoreIds: [
            'lore_studio_photo_1988',
            'lore_vayanashala_letter',
            'lore_newspaper_1998',
            'lore_archive_ledger',
          ],
          storyFlags: ['vaayanashala_reborn_community', 'tea_shop_revived', 'panchayat_conflict_resolved'],
        },
        npcTrust: {
          kunjuettan: 85,
          npc_chandran: 72,
          npc_rasiya: 68,
          npc_saraswathi: 65,
          npc_roshith: 52,
          npc_shibu: 58,
          npc_unniyettan: 50,
          npc_appu: 50,
        },
      }),
    );
    assert.equal(tupleSave.status, 'ok');
    assert.deepEqual(tupleSave.data.playerTransform, { x: 9.0, y: 0, z: -4.4, yaw: 2.5 });
    assert.equal(tupleSave.data.worldMemory.earnedEnding, 'village_legend');
  });

  test('Cloud Save HTTP API persists & restores v2 saves cleanly on Node server', async () => {
    const srv = await serverMod.startMultiplayerServer(0);
    try {
      const baseUrl = `http://127.0.0.1:${srv.port}`;
      const putRes = await fetch(`${baseUrl}/api/cloud-save?slot=test_unit`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          version: 2,
          wallet: { currentMoney: 333 },
          reputation: 64,
          worldMemory: { storyChapter: 6, earnedEnding: 'homecoming' },
        }),
      });
      assert.equal(putRes.status, 200);
      const getRes = await fetch(`${baseUrl}/api/cloud-save?slot=test_unit`);
      assert.equal(getRes.status, 200);
      const body = await getRes.json();
      assert.equal(body.ok, true);
      assert.equal(body.payload.wallet.currentMoney, 333);
      assert.equal(body.payload.worldMemory.earnedEnding, 'homecoming');
    } finally {
      await srv.close();
    }
  });
} finally {
  await vite.close();
}
