/**
 * POCKET HEIST — Stage 7 Sparring Arena & Rival Island Raids UI
 * Modular view renderer and action handler mounted inside the shared modal card.
 */
(function (global) {
  'use strict';

  const ARENA_ICON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/><path d="M14.5 6.5 18 3h3v3l-3.5 3.5"/><path d="M5 14l4 4"/><path d="M7 17l-3 3"/><path d="M3 19l2 2"/></svg>`;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatCd(ms) {
    const secs = Math.max(0, Math.ceil(ms / 1000));
    if (secs >= 60) {
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      return `${m}m ${s < 10 ? '0' : ''}${s}s`;
    }
    return `${secs}s`;
  }

  function createBattleUI(battle, economy, save, audio) {
    let arenaTab = 'raids'; // 'raids' | 'spar' | 'record'
    let activeSession = null;
    let lastSummary = null;
    let lastRivalId = null;
    let lastTurnEvents = [];
    let swapOpen = false;
    let tickTimer = null;

    function stopTimers() {
      if (tickTimer) {
        clearInterval(tickTimer);
        tickTimer = null;
      }
    }

    function getOwnedRosterIds() {
      if (!save) return [];
      const hatched = save.get().hatchedCreatures || [];
      return hatched.filter((id) => !!battle.CREATURE_COMBAT[id]);
    }

    function getLeadId(roster) {
      if (!roster.length) return null;
      const savedLead = save && save.getSelectedFighter ? save.getSelectedFighter() : null;
      if (savedLead && roster.indexOf(savedLead) !== -1) return savedLead;
      const comp = save && save.getActiveCompanion ? save.getActiveCompanion() : null;
      if (comp && roster.indexOf(comp) !== -1) return comp;
      return roster[0];
    }

    function elementChip(elId) {
      const el = battle.ELEMENTS[elId];
      if (!el) return '';
      return `<span class="el-chip el-${el.id}">${escapeHtml(el.name)}</span>`;
    }

    function settleBattleIfNeeded(session, ctx) {
      if (!session || session.status === 'active' || session.settled) return null;
      session.settled = true;

      const houseLv = save && save.getUpgradeLevel ? save.getUpgradeLevel('house') : 1;
      const houseMult = economy ? economy.getHouseCoinMultiplier(houseLv) : 1;
      const alreadyCleared =
        session.mode === 'raid' && save && save.hasClearedRival
          ? save.hasClearedRival(session.rival.id)
          : true;

      const rw = battle.calculateRewards(session, houseMult, alreadyCleared);
      let levelsGained = 0;

      if (save) {
        if (rw.coins > 0 || rw.xp > 0) {
          const profRes = save.awardHatchReward(rw.coins, rw.xp);
          levelsGained = profRes.levelsGained || 0;
        }
        if (rw.loot.length > 0) {
          for (let i = 0; i < rw.loot.length; i++) {
            const item = rw.loot[i];
            save.addResource(item.resourceId, item.qty);
          }
        }
        if (save.recordBattleResult) {
          const cdMs =
            session.mode === 'raid' && session.status === 'victory'
              ? (session.rival.cooldownSeconds || 30) * 1000
              : 0;
          save.recordBattleResult({
            mode: session.mode,
            rivalId: session.rival.id,
            title: session.rival.name,
            outcome: session.status,
            trophiesDelta: rw.trophiesDelta,
            coins: rw.coins,
            cooldownReadyAt: cdMs > 0 ? Date.now() + cdMs : 0,
            at: Date.now(),
          });
        }
      }

      if (session.status === 'victory') {
        if (ctx.onTaskEvent) ctx.onTaskEvent('battle', 1);
        if (audio.playVictory) audio.playVictory();
        else audio.playUpgrade();
      } else if (session.status === 'defeat') {
        if (audio.playDefeat) audio.playDefeat();
        else audio.playClose();
      } else {
        audio.playClose();
      }

      if (ctx.syncAll) ctx.syncAll();

      lastSummary = {
        ...rw,
        title: session.rival.name,
        mode: session.mode,
        rivalId: session.rival.id,
        levelsGained,
        houseBonusPct: houseMult > 1 ? Math.round((houseMult - 1) * 100) : 0,
      };
      return lastSummary;
    }

    function renderHub(els, ctx) {
      stopTimers();
      swapOpen = false;
      activeSession = null;
      lastSummary = null;
      lastTurnEvents = [];

      const roster = getOwnedRosterIds();
      const leadId = getLeadId(roster);
      const stats = save && save.getArenaStats ? save.getArenaStats() : {
        wins: 0, losses: 0, raidsCleared: 0, trophies: 0, streak: 0, bestStreak: 0, clearedRivalIds: [], rivalCooldowns: {}, history: [],
      };
      const now = Date.now();
      const houseMult = economy && save ? economy.getHouseCoinMultiplier(save.getUpgradeLevel('house')) : 1;

      els.modalBadge.className = 'modal-badge badge-arena';
      els.modalIcon.className = 'modal-icon-box icon-arena';
      els.modalIcon.innerHTML = ARENA_ICON_SVG;
      els.modalTitle.textContent = 'Sunmeadow Arena';
      els.modalSubtitle.textContent = 'Offline Sparring & NPC Rival Raids';
      els.modalBadge.textContent = `${stats.trophies} TROPHIES`;

      let html = `
        <div class="arena-stats-strip" aria-label="Arena stats">
          <div class="arena-stat"><strong>${stats.trophies}</strong><span>Trophies</span></div>
          <div class="arena-stat"><strong>${stats.wins}-${stats.losses}</strong><span>W-L</span></div>
          <div class="arena-stat"><strong>${stats.streak}</strong><span>Streak</span></div>
          <div class="arena-stat"><strong>${stats.raidsCleared}</strong><span>Raids</span></div>
        </div>`;

      if (roster.length === 0) {
        html += `
          <div class="arena-empty-card">
            <div class="shop-item-title">No Hatched Fighters Yet</div>
            <p class="shop-item-desc">Hatch your first creature at the Egg Incubation Station to unlock friendly sparring and NPC rival island raids!</p>
            <button class="menu-action-btn primary" type="button" style="width:100%;margin-top:8px" data-arena-action="open-hatchery">Go to Egg Hatchery</button>
          </div>`;
        els.modalBody.innerHTML = html;
        return;
      }

      // Lead fighter selector strip
      html += `<div class="milestone-heading">Lead Fighter (Bond Boosts Stats!)</div><div class="fighter-pick-row">`;
      roster.forEach((id) => {
        const def = battle.CREATURE_COMBAT[id];
        const pets = save ? save.getPetCount(id) : 0;
        const bond = battle.getBondTier(pets);
        const f = battle.buildFighter(id, { level: save ? save.get().profile.level : 1, bondPets: pets });
        const selected = id === leadId;
        html += `
          <button class="fighter-pick-chip ${selected ? 'is-selected' : ''}" type="button" data-arena-action="select-lead" data-species-id="${id}">
            <span class="fp-thumb">${ctx.creatureSvg(id)}</span>
            <span class="fp-meta">
              <strong>${escapeHtml(def.name)}</strong>
              <span>${bond.label} • ${f.maxHp} HP</span>
            </span>
          </button>`;
      });
      html += `</div>`;

      html += `
        <div class="sanctuary-tabs" role="tablist" aria-label="Arena sections" style="margin-top:8px">
          <button class="sanctuary-tab ${arenaTab === 'raids' ? 'active' : ''}" type="button" role="tab" aria-selected="${arenaTab === 'raids'}" data-arena-action="tab" data-tab="raids">Rival Raids</button>
          <button class="sanctuary-tab ${arenaTab === 'spar' ? 'active' : ''}" type="button" role="tab" aria-selected="${arenaTab === 'spar'}" data-arena-action="tab" data-tab="spar">Sparring</button>
          <button class="sanctuary-tab ${arenaTab === 'record' ? 'active' : ''}" type="button" role="tab" aria-selected="${arenaTab === 'record'}" data-arena-action="tab" data-tab="record">Record</button>
        </div>`;

      if (arenaTab === 'raids') {
        html += `<div class="arena-note">Flora &gt; Storm &gt; Ember &gt; Flora • Solo NPC Rival Islands (no network required)</div><div class="raid-list">`;
        let hasCooling = false;
        battle.RIVAL_ISLANDS.forEach((island) => {
          const cleared = stats.clearedRivalIds.indexOf(island.id) !== -1;
          const readyAt = stats.rivalCooldowns[island.id] || 0;
          const cdLeft = Math.max(0, readyAt - now);
          if (cdLeft > 0) hasCooling = true;
          const payout = Math.round(island.rewardCoins * houseMult);
          const lootTxt = island.loot
            .map((l) => `${l.qty} ${economy && economy.RESOURCES[l.resourceId] ? economy.RESOURCES[l.resourceId].shortName : l.resourceId}`)
            .join(', ');
          const leadEnemy = battle.CREATURE_COMBAT[island.squad[0].speciesId];
          html += `
            <div class="raid-card diff-${island.diffKey}">
              <div class="raid-head">
                <div>
                  <div class="raid-title-row">
                    <span class="shop-item-title">${escapeHtml(island.name)}</span>
                    <span class="diff-pill diff-${island.diffKey}">${escapeHtml(island.difficulty)}</span>
                    ${!cleared ? `<span class="first-clear-pill">1st Clear +${island.firstClearBonusCoins}g</span>` : `<span class="cleared-pill">Cleared</span>`}
                  </div>
                  <div class="shop-item-desc">${escapeHtml(island.rivalName)} • ${island.squad.length} ${island.squad.length === 1 ? 'creature' : 'creatures'} • ${escapeHtml(island.recommended)}</div>
                </div>
                <button class="milestone-btn raid-go-btn" type="button" data-arena-action="start-battle" data-rival-id="${island.id}" ${cdLeft > 0 ? 'disabled' : ''}>${cdLeft > 0 ? formatCd(cdLeft) : 'Raid!'}</button>
              </div>
              <div class="raid-meta-row">
                <span>${elementChip(leadEnemy.element)} ${island.squad.map((s) => escapeHtml(s.label)).join(' + ')}</span>
                <span class="raid-loot">+${payout}g • +${island.trophiesWin}🏆${lootTxt ? ` • ${escapeHtml(lootTxt)}` : ''}</span>
              </div>
            </div>`;
        });
        html += `</div>`;

        if (hasCooling) {
          tickTimer = setInterval(() => {
            if (activeSession || arenaTab !== 'raids' || ctx.activeModalType !== 'arena') {
              stopTimers();
              return;
            }
            const curNow = Date.now();
            const curStats = save && save.getArenaStats ? save.getArenaStats() : null;
            const cds = (curStats && curStats.rivalCooldowns) || {};
            let anyStillCooling = false;
            let anyFinished = false;
            battle.RIVAL_ISLANDS.forEach((isl) => {
              const btn = els.modalBody.querySelector
                ? els.modalBody.querySelector(`[data-rival-id="${isl.id}"]`)
                : null;
              const left = Math.max(0, (cds[isl.id] || 0) - curNow);
              if (left > 0) {
                anyStillCooling = true;
                if (btn) {
                  btn.textContent = formatCd(left);
                  btn.disabled = true;
                }
              } else if (btn && btn.disabled) {
                anyFinished = true;
              }
            });
            if (anyFinished || !anyStillCooling) {
              renderHub(els, ctx);
            }
          }, 1000);
        }
      } else if (arenaTab === 'spar') {
        html += `<div class="arena-note">Zero cooldown practice duels to test elemental matchups and earn bonus coins &amp; XP.</div><div class="raid-list">`;
        battle.SPAR_OPPONENTS.forEach((sp) => {
          const foe = battle.CREATURE_COMBAT[sp.squad[0].speciesId];
          const payout = Math.round(sp.rewardCoins * houseMult);
          html += `
            <div class="raid-card diff-spar">
              <div class="raid-head">
                <div class="spar-row-left">
                  <span class="spar-thumb">${ctx.creatureSvg(foe.id)}</span>
                  <div>
                    <div class="shop-item-title">${escapeHtml(sp.name)} ${elementChip(foe.element)}</div>
                    <div class="shop-item-desc">Friendly duel • +${payout}g • +${sp.rewardXp}% XP • +${sp.trophiesWin} Trophy</div>
                  </div>
                </div>
                <button class="milestone-btn" type="button" data-arena-action="start-battle" data-rival-id="${sp.id}">Spar</button>
              </div>
            </div>`;
        });
        html += `</div>`;
      } else {
        html += `<div class="detail-list" style="margin-top:8px">
          <div class="detail-row"><span>Total Wins</span><strong>${stats.wins}</strong></div>
          <div class="detail-row"><span>Rival Raids Cleared</span><strong>${stats.raidsCleared}</strong></div>
          <div class="detail-row"><span>Best Win Streak</span><strong>${stats.bestStreak}</strong></div>
          <div class="detail-row"><span>Islands First-Cleared</span><strong>${stats.clearedRivalIds.length} / ${battle.RIVAL_ISLANDS.length}</strong></div>
        </div>`;
        html += `<div class="milestone-heading" style="margin-top:10px">Recent Matches</div>`;
        if (!stats.history || stats.history.length === 0) {
          html += `<p class="shop-item-desc">No matches recorded yet. Start a Spar or Rival Raid above!</p>`;
        } else {
          html += `<div class="history-list">`;
          stats.history.slice(0, 6).forEach((h) => {
            const cls = h.outcome === 'victory' ? 'is-win' : h.outcome === 'defeat' ? 'is-loss' : 'is-retreat';
            const tag = h.outcome === 'victory' ? 'WIN' : h.outcome === 'defeat' ? 'REST' : 'LEFT';
            html += `<div class="history-row ${cls}">
              <span class="hist-badge">${tag}</span>
              <span class="hist-title">${escapeHtml(h.title)}</span>
              <span class="hist-reward">${h.coins > 0 ? `+${h.coins}g` : ''}${h.trophiesDelta > 0 ? ` +${h.trophiesDelta}🏆` : ''}</span>
            </div>`;
          });
          html += `</div>`;
        }
      }

      els.modalBody.innerHTML = html;
    }

    function renderBattleView(els, ctx) {
      stopTimers();
      if (!activeSession) {
        renderHub(els, ctx);
        return;
      }
      const s = activeSession.session;
      if (s.status !== 'active') {
        renderSummaryView(els, ctx);
        return;
      }

      const p = activeSession.getActivePlayer();
      const e = activeSession.getActiveEnemy();
      const pHpPct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
      const pEnPct = Math.max(0, Math.min(100, (p.energy / p.maxEnergy) * 100));
      const eHpPct = Math.max(0, Math.min(100, (e.hp / e.maxHp) * 100));
      const treats = save ? save.getResourceCount('sunberry_treat') : 0;
      const aliveAlternates = s.playerTeam.filter((f, idx) => idx !== s.activePlayerIdx && f.hp > 0);
      const remainingEnemies = s.enemyTeam.filter((f) => f.hp > 0).length;

      const pAnim =
        s.lastPlayerAction === 'heal' || s.lastPlayerAction === 'buff'
          ? 'anim-heal'
          : s.lastEnemyAction === 'attack' || s.lastEnemyAction === 'crit'
            ? 'anim-hit'
            : s.lastPlayerAction === 'attack' || s.lastPlayerAction === 'crit'
              ? 'anim-lunge-up'
              : '';
      const eAnim =
        s.lastPlayerAction === 'attack' || s.lastPlayerAction === 'crit'
          ? 'anim-hit'
          : s.lastEnemyAction === 'heal' || s.lastEnemyAction === 'buff'
            ? 'anim-heal'
            : s.lastEnemyAction === 'attack' || s.lastEnemyAction === 'crit'
              ? 'anim-lunge-down'
              : '';

      let enemyPopHtml = '';
      let playerPopHtml = '';
      for (let i = 0; i < lastTurnEvents.length; i++) {
        const ev = lastTurnEvents[i];
        if (ev.side === 'player') {
          if (ev.kind === 'crit') {
            enemyPopHtml = `<span class="battle-pop pop-crit">-${ev.amount}! CRIT</span>`;
          } else if (ev.kind === 'attack') {
            enemyPopHtml = `<span class="battle-pop pop-dmg">-${ev.amount}</span>`;
          } else if (ev.kind === 'heal') {
            playerPopHtml = `<span class="battle-pop pop-heal">+${ev.amount} HP</span>`;
          } else if (ev.kind === 'buff') {
            playerPopHtml = `<span class="battle-pop pop-buff">GUARD ↑</span>`;
          }
        } else if (ev.side === 'enemy') {
          if (ev.kind === 'crit') {
            playerPopHtml = `<span class="battle-pop pop-crit">-${ev.amount}! CRIT</span>`;
          } else if (ev.kind === 'attack') {
            playerPopHtml = `<span class="battle-pop pop-dmg">-${ev.amount}</span>`;
          } else if (ev.kind === 'heal') {
            enemyPopHtml = `<span class="battle-pop pop-heal">+${ev.amount} HP</span>`;
          } else if (ev.kind === 'buff') {
            enemyPopHtml = `<span class="battle-pop pop-buff">GUARD ↑</span>`;
          }
        }
      }

      els.modalBadge.className = 'modal-badge badge-arena';
      els.modalIcon.className = 'modal-icon-box icon-arena';
      els.modalIcon.innerHTML = ARENA_ICON_SVG;
      els.modalTitle.textContent = s.rival.name;
      els.modalSubtitle.textContent = `Turn ${s.turn} • ${s.rival.rivalName}`;
      els.modalBadge.textContent = s.mode === 'raid' ? 'NPC RAID' : 'SPAR';

      let html = `
        <div class="battle-stage">
          <div class="battle-lane lane-enemy ${eAnim}">
            ${enemyPopHtml}
            <div class="lane-info">
              <div class="lane-name-row">
                <strong>${escapeHtml(e.name)}</strong>
                ${elementChip(e.element)}
                <span class="squad-pips">${remainingEnemies}/${s.enemyTeam.length}</span>
              </div>
              <div class="hp-bar-wrap">
                <div class="hp-bar-track"><div class="hp-bar-fill enemy" style="width:${eHpPct.toFixed(1)}%"></div></div>
                <span class="hp-text">${e.hp}/${e.maxHp}</span>
              </div>
              <div class="status-chips">
                ${e.guardPct > 0 ? `<span class="st-chip guard">Guard</span>` : ''}
                ${e.atkBoost > 0 ? `<span class="st-chip boost">+ATK</span>` : ''}
              </div>
            </div>
            <div class="lane-art">${ctx.creatureSvg(e.speciesId)}</div>
          </div>

          <div class="battle-log-box" aria-live="polite">
            ${s.log.slice(-3).map((line) => `<div class="battle-log-line">${escapeHtml(line)}</div>`).join('')}
          </div>

          <div class="battle-lane lane-player ${pAnim}">
            ${playerPopHtml}
            <div class="lane-art">${ctx.creatureSvg(p.speciesId)}</div>
            <div class="lane-info">
              <div class="lane-name-row">
                <strong>${escapeHtml(p.name)}</strong>
                ${elementChip(p.element)}
                <span class="bond-mini-pill">${escapeHtml(p.bondTier)}</span>
              </div>
              <div class="hp-bar-wrap">
                <div class="hp-bar-track"><div class="hp-bar-fill player" style="width:${pHpPct.toFixed(1)}%"></div></div>
                <span class="hp-text">${p.hp}/${p.maxHp}</span>
              </div>
              <div class="hp-bar-wrap" style="margin-top:3px">
                <div class="en-bar-track"><div class="en-bar-fill" style="width:${pEnPct.toFixed(1)}%"></div></div>
                <span class="hp-text en">${p.energy} EN</span>
              </div>
              <div class="status-chips">
                ${p.guardPct > 0 ? `<span class="st-chip guard">Guard -${Math.round(p.guardPct * 100)}%</span>` : ''}
                ${p.atkBoost > 0 ? `<span class="st-chip boost">+${Math.round(p.atkBoost * 100)}% ATK</span>` : ''}
              </div>
            </div>
          </div>
        </div>`;

      if (swapOpen && aliveAlternates.length > 0) {
        html += `<div class="milestone-heading" style="margin-top:8px">Choose Replacement Fighter</div><div class="fighter-pick-row">`;
        aliveAlternates.forEach((alt) => {
          html += `
            <button class="fighter-pick-chip" type="button" data-arena-action="swap-to" data-species-id="${alt.speciesId}">
              <span class="fp-thumb">${ctx.creatureSvg(alt.speciesId)}</span>
              <span class="fp-meta">
                <strong>${escapeHtml(alt.name)}</strong>
                <span>${alt.hp}/${alt.maxHp} HP • ${alt.energy} EN</span>
              </span>
            </button>`;
        });
        html += `</div><button class="menu-action-btn" type="button" style="width:100%;margin-top:6px" data-arena-action="toggle-swap">Back to Moves</button>`;
      } else {
        html += `<div class="move-grid">`;
        p.moves.forEach((m) => {
          const canUse = p.energy >= (m.energyCost || 0);
          const costLabel = m.energyCost > 0 ? `${m.energyCost} EN` : 'Free';
          let matchChip = '';
          if ((m.type === 'attack' || m.type === 'special') && typeof battle.getElementMultiplier === 'function') {
            const rel = battle.getElementMultiplier(m.element || p.element, e.element);
            if (rel.mult > 1.01) {
              matchChip = `<span class="el-hint is-strong">↑ ${rel.mult}×</span>`;
            } else if (rel.mult < 0.99) {
              matchChip = `<span class="el-hint is-weak">↓ ${rel.mult}×</span>`;
            }
          }
          html += `
            <button class="move-btn move-${m.type}" type="button" data-arena-action="use-move" data-move-id="${m.id}" ${canUse ? '' : 'disabled'}>
              <div class="move-btn-top">
                <strong>${escapeHtml(m.name)}</strong>
                <span class="move-badges">${matchChip}<span class="move-cost">${costLabel}</span></span>
              </div>
              <span class="move-desc">${escapeHtml(m.desc)}</span>
            </button>`;
        });
        html += `
          <button class="move-btn move-treat" type="button" data-arena-action="use-treat" ${treats > 0 && p.hp < p.maxHp ? '' : 'disabled'}>
            <div class="move-btn-top">
              <strong>Treat (×${treats})</strong>
              <span class="move-cost">Item</span>
            </div>
            <span class="move-desc">+45% HP &amp; +25 EN</span>
          </button>
        </div>
        <div class="battle-utility-row">
          ${aliveAlternates.length > 0 ? `<button class="menu-action-btn" type="button" data-arena-action="toggle-swap">Swap (${aliveAlternates.length})</button>` : ''}
          <button class="menu-action-btn" type="button" data-arena-action="retreat">Retreat</button>
        </div>`;
      }

      els.modalBody.innerHTML = html;
    }

    function renderSummaryView(els, ctx) {
      stopTimers();
      const sum = lastSummary;
      if (!sum) {
        renderHub(els, ctx);
        return;
      }

      const isWin = sum.outcome === 'victory';
      const isLoss = sum.outcome === 'defeat';

      els.modalBadge.className = isWin ? 'modal-badge badge-ready' : 'modal-badge badge-arena';
      els.modalIcon.className = 'modal-icon-box icon-arena';
      els.modalIcon.innerHTML = ARENA_ICON_SVG;
      els.modalTitle.textContent = isWin ? 'Victory!' : isLoss ? 'Well Fought!' : 'Retreated Safely';
      els.modalSubtitle.textContent = sum.title;
      els.modalBadge.textContent = isWin ? 'VICTORY' : isLoss ? 'RECOVERED' : 'RETREAT';

      const lootLine =
        sum.loot && sum.loot.length > 0
          ? sum.loot
              .map((l) => `+${l.qty} ${economy && economy.RESOURCES[l.resourceId] ? economy.RESOURCES[l.resourceId].shortName : l.resourceId}`)
              .join(' • ')
          : '';

      let html = `
        <div class="battle-summary-card ${isWin ? 'is-win' : ''}">
          <p class="modal-desc" style="margin:0 0 10px">
            ${
              isWin
                ? `Your Sanctuary team defeated <strong>${escapeHtml(sum.title)}</strong>!`
                : isLoss
                  ? 'Your companions rested up with no coins or items lost. Try boosting Bond or using a Sunberry Treat!'
                  : 'You stepped out of the ring safely. All companions are rested and ready.'
            }
          </p>
          <div class="detail-list">
            <div class="detail-row"><span>Coins Earned</span><strong>+${sum.coins}g${sum.houseBonusPct > 0 && sum.coins > 0 ? ` (+${sum.houseBonusPct}% Cottage)` : ''}</strong></div>
            ${sum.firstClearBonus > 0 ? `<div class="detail-row"><span>First-Clear Bonus</span><strong>Included (+${sum.firstClearBonus}g)</strong></div>` : ''}
            <div class="detail-row"><span>XP Earned</span><strong>+${sum.xp}% XP${sum.levelsGained > 0 ? ' • LEVEL UP!' : ''}</strong></div>
            ${sum.trophiesDelta > 0 ? `<div class="detail-row"><span>Arena Trophies</span><strong>+${sum.trophiesDelta}</strong></div>` : ''}
            ${lootLine ? `<div class="detail-row"><span>Raid Loot</span><strong>${escapeHtml(lootLine)}</strong></div>` : ''}
          </div>
        </div>
        <div class="sanctuary-footer" style="margin-top:10px">
          ${sum.mode === 'spar' ? `<button class="menu-action-btn primary" type="button" data-arena-action="start-battle" data-rival-id="${escapeHtml(sum.rivalId)}">Spar Again</button>` : ''}
          <button class="menu-action-btn ${sum.mode === 'spar' ? '' : 'primary'}" type="button" data-arena-action="back-hub">Arena Hub</button>
          <button class="menu-action-btn" type="button" data-arena-action="close-modal">Return</button>
        </div>`;

      els.modalBody.innerHTML = html;
    }

    function startBattle(rivalId, els, ctx) {
      const roster = getOwnedRosterIds();
      if (roster.length === 0) return;
      const rivalInfo = battle.getRivalById(rivalId);
      if (!rivalInfo) return;

      if (rivalInfo.mode === 'raid' && save && save.getRivalCooldownReadyAt) {
        const readyAt = save.getRivalCooldownReadyAt(rivalId);
        if (Date.now() < readyAt) {
          ctx.showToast(`Scout party resting (${formatCd(readyAt - Date.now())} left)`);
          return;
        }
      }

      const leadId = getLeadId(roster);
      activeSession = battle.createBattleSession({
        playerIds: roster,
        leadId,
        rivalId,
        getPlayerLevel: () => (save ? save.get().profile.level : 1),
        getPetCount: (id) => (save ? save.getPetCount(id) : 0),
      });
      if (!activeSession) return;
      lastRivalId = rivalId;
      lastTurnEvents = [];
      swapOpen = false;
      lastSummary = null;
      audio.playInteract();
      renderBattleView(els, ctx);
    }

    function playTurnAudio(res) {
      if (!res || !Array.isArray(res.events) || res.events.length === 0) return;
      const first = res.events[0];
      if (first.kind === 'heal' || first.kind === 'buff') {
        if (audio.playBattleHeal) audio.playBattleHeal();
        else audio.playBondChime();
      } else if (first.kind === 'crit') {
        if (audio.playBattleCrit) audio.playBattleCrit();
        else audio.playInteract();
      } else {
        if (audio.playBattleHit) audio.playBattleHit();
        else audio.playClick();
      }
    }

    function handleAction(btn, els, ctx) {
      const action = btn.getAttribute('data-arena-action');
      if (!action) return false;

      if (action === 'open-hatchery') {
        stopTimers();
        ctx.openHatchery();
        return true;
      }
      if (action === 'close-modal') {
        stopTimers();
        ctx.closeModal();
        return true;
      }
      if (action === 'tab') {
        arenaTab = btn.getAttribute('data-tab') || 'raids';
        audio.playClick();
        renderHub(els, ctx);
        return true;
      }
      if (action === 'back-hub') {
        audio.playClick();
        renderHub(els, ctx);
        return true;
      }
      if (action === 'select-lead' && save) {
        const sid = btn.getAttribute('data-species-id');
        if (save.setSelectedFighter && save.setSelectedFighter(sid)) {
          audio.playClick();
          renderHub(els, ctx);
        }
        return true;
      }
      if (action === 'start-battle') {
        const rivalId = btn.getAttribute('data-rival-id') || lastRivalId;
        startBattle(rivalId, els, ctx);
        return true;
      }
      if (action === 'toggle-swap') {
        swapOpen = !swapOpen;
        audio.playClick();
        renderBattleView(els, ctx);
        return true;
      }
      if (action === 'swap-to' && activeSession) {
        const sid = btn.getAttribute('data-species-id');
        const res = activeSession.switchFighter(sid);
        swapOpen = false;
        if (res.ok) {
          lastTurnEvents = res.events || [];
          audio.playCompanionToggle();
          if (activeSession.session.status !== 'active') {
            settleBattleIfNeeded(activeSession.session, ctx);
          }
          renderBattleView(els, ctx);
        }
        return true;
      }
      if (action === 'use-move' && activeSession) {
        const moveId = btn.getAttribute('data-move-id');
        const res = activeSession.useMove(moveId);
        if (res.ok) {
          lastTurnEvents = res.events || [];
          if (activeSession.session.status !== 'active') {
            settleBattleIfNeeded(activeSession.session, ctx);
          } else {
            playTurnAudio(res);
          }
          renderBattleView(els, ctx);
        }
        return true;
      }
      if (action === 'use-treat' && activeSession && save) {
        if (activeSession.session.status !== 'active') return true;
        if (save.getResourceCount('sunberry_treat') <= 0) return true;
        const res = activeSession.useTreat();
        if (res.ok) {
          save.addResource('sunberry_treat', -1);
          lastTurnEvents = res.events || [];
          if (activeSession.session.status !== 'active') {
            settleBattleIfNeeded(activeSession.session, ctx);
          } else {
            playTurnAudio(res);
          }
          if (ctx.syncAll) ctx.syncAll();
          renderBattleView(els, ctx);
        }
        return true;
      }
      if (action === 'retreat' && activeSession) {
        activeSession.retreat();
        settleBattleIfNeeded(activeSession.session, ctx);
        renderBattleView(els, ctx);
        return true;
      }
      return false;
    }

    return {
      renderHub,
      handleAction,
      stopTimers,
      isBattleActive: () => !!(activeSession && activeSession.session && activeSession.session.status === 'active'),
      ARENA_ICON_SVG,
    };
  }

  global.PHBattleUI = { createBattleUI, ARENA_ICON_SVG };
})(window);
