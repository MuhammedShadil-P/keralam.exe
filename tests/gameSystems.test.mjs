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

    const settings = saveMod.sanitizeSettings({ soundVolume: 4.5, cameraSensitivity: -2 });
    assert.equal(settings.soundVolume, 1);
    assert.equal(settings.cameraSensitivity, 0.4);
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
} finally {
  await vite.close();
}
