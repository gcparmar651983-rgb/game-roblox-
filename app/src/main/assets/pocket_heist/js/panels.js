/**
 * POCKET HEIST — Island Shop, Upgrades & Resource Panels (Stage 5)
 * Keeps shop/market, crafting, decor, and cottage upgrade UI modular and outside ui.js.
 */
(function (global) {
  'use strict';

  const RES_SVGS = {
    berries: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="14" r="5" fill="#E0526F" stroke="#4F1826" stroke-width="1.8"/><circle cx="15.5" cy="14.5" r="4.8" fill="#F06884" stroke="#4F1826" stroke-width="1.8"/><circle cx="12.5" cy="9.5" r="4.6" fill="#D94162" stroke="#4F1826" stroke-width="1.8"/><path d="M9 5c2 0 3.5 1.5 4 3 1-1.5 2.5-2.5 4-2" fill="none" stroke="#4A8F35" stroke-width="2" stroke-linecap="round"/></svg>`,
    dew: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c4.2 5.4 6.5 8.8 6.5 11.8a6.5 6.5 0 0 1-13 0C5.5 11.8 7.8 8.4 12 3Z" fill="#59D3FA" stroke="#185270" stroke-width="1.8"/><ellipse cx="9.6" cy="14.2" rx="1.6" ry="2.8" fill="rgba(255,255,255,0.65)" transform="rotate(15 9.6 14.2)"/></svg>`,
    shards: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 6 10l6 11.5L18 10 12 2.5Z" fill="#78BAFF" stroke="#1B4278" stroke-width="1.8"/><path d="M12 2.5 9.5 10 12 21.5 14.5 10Z" fill="#C4ECFF" opacity="0.72"/></svg>`,
    clover: `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="#F5C445" stroke="#6E4B0C" stroke-width="1.6"><circle cx="9" cy="8.5" r="4"/><circle cx="15" cy="8.5" r="4"/><circle cx="9" cy="14.5" r="4"/><circle cx="15" cy="14.5" r="4"/></g><path d="M12 15v6.5" stroke="#4A8F35" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    sunberry_treat: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7.5" fill="#FF98B4" stroke="#5A1C30" stroke-width="1.8"/><path d="M8 10c2.2-2.2 5.8-2.2 8 0" fill="none" stroke="#FFF4B8" stroke-width="2.4" stroke-linecap="round"/><circle cx="10" cy="13" r="1.4" fill="#FFF0F5"/><circle cx="14.5" cy="12" r="1.3" fill="#FFF0F5"/></svg>`,
    hearth_ember: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c2 4 6.5 6.8 6.5 11.8a6.5 6.5 0 0 1-13 0c0-3.2 1.8-6 3.5-7.8-.2 2.2 1 3.4 2.2 3.8-.4-2.8.1-5.6.8-7.8Z" fill="#FF9B3D" stroke="#6E2A0E" stroke-width="1.8"/><path d="M12 11c1.4 2 2.8 3.2 2.8 5a2.8 2.8 0 0 1-5.6 0c0-1.6 1.4-3.2 2.8-5Z" fill="#FFE87C"/></svg>`,
  };

  function getResSvg(id) {
    return RES_SVGS[id] || RES_SVGS.clover;
  }

  function createPanels(economy, save, audio) {
    let shopTab = 'supplies';

    function pouchHtml() {
      const ids = ['berries', 'dew', 'shards', 'clover', 'sunberry_treat', 'hearth_ember'];
      let html = `<div class="pouch-strip" aria-label="Inventory pouch">`;
      ids.forEach((id) => {
        const count = save ? save.getResourceCount(id) : 0;
        const label =
          economy.RESOURCES[id]
            ? economy.RESOURCES[id].shortName
            : id === 'sunberry_treat'
              ? 'Treats'
              : 'Embers';
        html += `<div class="pouch-chip" title="${label}"><span class="pouch-icon">${getResSvg(id)}</span><span class="pouch-count">${count}</span></div>`;
      });
      html += `</div>`;
      return html;
    }

    function canAffordFull(coinCost, resourceCost) {
      if (!save) return false;
      const coins = save.get().profile.coins;
      if (coins < (coinCost || 0)) return false;
      return economy.canAffordResources(save, resourceCost);
    }

    function renderShopView(els, ctx) {
      const houseLv = save ? save.getUpgradeLevel('house') : 1;
      const incLv = save ? save.getUpgradeLevel('incubator') : 1;
      const coinMult = economy.getHouseCoinMultiplier(houseLv);
      const bonusLabel = coinMult > 1 ? ` • +${Math.round((coinMult - 1) * 100)}% Sale Bonus` : '';

      els.modalBadge.className = 'modal-badge badge-shop';
      els.modalIcon.className = 'modal-icon-box icon-shop';
      els.modalIcon.innerHTML = ctx.icons.basket;
      els.modalTitle.textContent = 'Meadow Market';
      els.modalSubtitle.textContent = `Supplies, Orders & Upgrades${bonusLabel}`;
      els.modalBadge.textContent = `${save ? save.get().profile.coins : 0}g`;

      let html = pouchHtml();
      html += `
        <div class="sanctuary-tabs" role="tablist" aria-label="Market sections">
          <button class="sanctuary-tab ${shopTab === 'supplies' ? 'active' : ''}" type="button" role="tab" aria-selected="${shopTab === 'supplies'}" data-panel-action="shop-tab" data-tab="supplies">Supplies</button>
          <button class="sanctuary-tab ${shopTab === 'decor' ? 'active' : ''}" type="button" role="tab" aria-selected="${shopTab === 'decor'}" data-panel-action="shop-tab" data-tab="decor">Decor</button>
          <button class="sanctuary-tab ${shopTab === 'upgrades' ? 'active' : ''}" type="button" role="tab" aria-selected="${shopTab === 'upgrades'}" data-panel-action="shop-tab" data-tab="upgrades">Upgrades</button>
        </div>`;

      if (shopTab === 'supplies') {
        const crate = economy.HARVEST_CRATE;
        const canCrate = economy.canAffordResources(save, crate.cost);
        const crateCoins = Math.round(crate.rewardCoins * coinMult);
        html += `
          <div class="shop-section-card is-highlight">
            <div class="shop-row-head">
              <div>
                <div class="shop-item-title">${crate.name}</div>
                <div class="shop-item-desc">${crate.desc}</div>
              </div>
              <button class="milestone-btn" type="button" data-panel-action="turn-in-crate" ${canCrate ? '' : 'disabled'}>Fill (+${crateCoins}g)</button>
            </div>
            <div class="shop-meta-line">Needs: 1 Berries • 1 Dew • 1 Shards • 1 Clover • Reward: +${crate.rewardXp}% XP</div>
          </div>`;

        html += `<div class="milestone-heading">Boosts & Treats</div><div class="shop-list">`;
        economy.SHOP_ITEMS.forEach((item) => {
          const canBuy = canAffordFull(item.coinCost, {});
          const canCraft = economy.canAffordResources(save, item.craftCost);
          const owned = save ? save.getResourceCount(item.id) : 0;
          const craftStr = economy.formatCost(0, item.craftCost);
          html += `
            <div class="shop-item-card">
              <div class="shop-item-icon">${getResSvg(item.id)}</div>
              <div class="shop-item-body">
                <div class="shop-item-title">${item.name} <span class="owned-pill">×${owned}</span></div>
                <div class="shop-item-desc">${item.desc}</div>
                <div class="shop-btn-pair">
                  <button class="shop-mini-btn primary" type="button" data-panel-action="buy-item" data-item-id="${item.id}" ${canBuy ? '' : 'disabled'}>Buy ${item.coinCost}g</button>
                  <button class="shop-mini-btn" type="button" data-panel-action="craft-item" data-item-id="${item.id}" ${canCraft ? '' : 'disabled'}>Craft (${craftStr})</button>
                </div>
              </div>
            </div>`;
        });
        html += `</div>`;

        html += `<div class="milestone-heading">Sell Foraged Goods</div><div class="sell-grid">`;
        economy.RESOURCE_LIST.forEach((rid) => {
          const r = economy.RESOURCES[rid];
          const count = save ? save.getResourceCount(rid) : 0;
          const value = Math.round(r.sellValue * coinMult);
          html += `
            <button class="sell-chip" type="button" data-panel-action="sell-res" data-res-id="${rid}" ${count > 0 ? '' : 'disabled'}>
              <span class="sell-icon">${getResSvg(rid)}</span>
              <span class="sell-name">${r.shortName} (${count})</span>
              <span class="sell-val">+${value}g</span>
            </button>`;
        });
        html += `</div>`;
      } else if (shopTab === 'decor') {
        html += `<div class="milestone-heading">Sunmeadow Island Decor</div><div class="shop-list">`;
        economy.DECOR_ITEMS.forEach((decor) => {
          const owned = save && save.hasDecor(decor.id);
          const canBuy = !owned && canAffordFull(decor.coinCost, decor.resourceCost);
          const costStr = economy.formatCost(decor.coinCost, decor.resourceCost);
          html += `
            <div class="shop-item-card ${owned ? 'is-owned' : ''}">
              <div class="shop-item-body">
                <div class="shop-item-title">${decor.name}</div>
                <div class="shop-item-desc">${decor.desc}</div>
                <div class="shop-btn-pair">
                  ${
                    owned
                      ? `<span class="milestone-status">PLACED ON ISLAND</span>`
                      : `<button class="shop-mini-btn primary" type="button" data-panel-action="buy-decor" data-decor-id="${decor.id}" ${canBuy ? '' : 'disabled'}>Place (${costStr})</button>`
                  }
                </div>
              </div>
            </div>`;
        });
        html += `</div>`;
      } else {
        html += `<div class="milestone-heading">Sanctuary Upgrades</div><div class="shop-list">`;
        [
          { id: 'house', name: 'Timberveil Cottage', cur: houseLv, perk: houseLv >= 3 ? '+25% coins on all activities' : houseLv === 2 ? '+10% bonus coins on all activities' : 'Base cozy cottage' },
          { id: 'incubator', name: 'Egg Incubation Station', cur: incLv, perk: incLv >= 3 ? '50% faster eggs • Warm -15s • +25% hatch reward' : incLv === 2 ? '30% faster eggs • Warm -12s' : 'Standard hatch speed • Warm -10s' },
        ].forEach((b) => {
          const next = economy.getNextUpgrade(b.id, b.cur);
          const canUp = next ? canAffordFull(next.coinCost, next.resourceCost) : false;
          const costStr = next ? economy.formatCost(next.coinCost, next.resourceCost) : '';
          html += `
            <div class="shop-section-card ${!next ? 'is-owned' : ''}">
              <div class="shop-row-head">
                <div>
                  <div class="shop-item-title">${b.name} <span class="owned-pill">LV ${b.cur}/3</span></div>
                  <div class="shop-item-desc">${next ? `Next: <strong>${next.name}</strong> — ${next.desc}` : `Maxed: ${b.perk}`}</div>
                </div>
              </div>
              <div class="shop-meta-line">Current: ${b.perk}</div>
              ${
                next
                  ? `<div class="shop-btn-pair" style="margin-top:8px"><button class="shop-mini-btn primary" type="button" data-panel-action="upgrade-building" data-building-id="${b.id}" ${canUp ? '' : 'disabled'}>Upgrade (${costStr})</button></div>`
                  : `<div style="margin-top:6px"><span class="milestone-status">MAX LEVEL</span></div>`
              }
            </div>`;
        });
        html += `</div>`;
      }

      html += `
        <div class="sanctuary-footer" style="margin-top:10px">
          <button class="menu-action-btn" type="button" data-panel-action="open-hatchery">Egg Hatchery</button>
          <button class="menu-action-btn" type="button" data-sanctuary-action="open-sanctuary">Sanctuary</button>
        </div>`;

      els.modalBody.innerHTML = html;
    }

    function renderHouseUpgradeView(target, els, ctx) {
      const lv = save ? save.getUpgradeLevel('house') : 1;
      const next = economy.getNextUpgrade('house', lv);
      const mult = economy.getHouseCoinMultiplier(lv);
      const canUp = next ? canAffordFull(next.coinCost, next.resourceCost) : false;
      const costStr = next ? economy.formatCost(next.coinCost, next.resourceCost) : '';

      els.modalBadge.className = lv >= 3 ? 'modal-badge badge-ready' : 'modal-badge';
      els.modalIcon.className = 'modal-icon-box';
      els.modalBadge.textContent = `HOME BASE • LV ${lv}/3`;
      els.modalIcon.innerHTML = ctx.icons.house;
      els.modalTitle.textContent = target.title;
      els.modalSubtitle.textContent = lv >= 3 ? 'Sunhearth Lodge (Maxed)' : lv === 2 ? 'Garden Extension Cottage' : 'Cozy Hillside Retreat';

      let html = `<p class="modal-desc">${target.description}</p>`;
      html += `
        <div class="detail-list">
          <div class="detail-row"><span>Cottage Tier</span><strong>Level ${lv} of 3</strong></div>
          <div class="detail-row"><span>Coin Bonus</span><strong>${mult > 1 ? `+${Math.round((mult - 1) * 100)}% Coins` : 'Standard (0%)'}</strong></div>
          <div class="detail-row"><span>Decor Placed</span><strong>${save ? save.getUnlockedDecor().length : 0} / ${economy.DECOR_ITEMS.length}</strong></div>
        </div>`;

      if (next) {
        html += `
          <div class="shop-section-card is-highlight" style="margin-top:10px">
            <div class="shop-item-title">Next Upgrade: ${next.name} (LV ${next.level})</div>
            <div class="shop-item-desc">${next.desc}</div>
            <button class="menu-action-btn primary" type="button" style="width:100%;margin-top:8px" data-panel-action="upgrade-building" data-building-id="house" ${canUp ? '' : 'disabled'}>Upgrade (${costStr})</button>
          </div>`;
      } else {
        html += `<div class="shop-section-card is-owned" style="margin-top:10px"><span class="milestone-status">MAX LEVEL • SUNHEARTH LODGE</span></div>`;
      }

      html += `
        <div class="sanctuary-footer" style="margin-top:10px">
          <button class="menu-action-btn" type="button" data-panel-action="open-shop">Island Shop</button>
          <button class="menu-action-btn" type="button" data-panel-action="open-hatchery">Egg Hatchery</button>
        </div>`;

      els.modalBody.innerHTML = html;
    }

    function renderTaskBoardView(target, els, ctx) {
      const todayKey = economy.getTodayKey ? economy.getTodayKey() : '2026-01-01';
      if (save && save.syncDailyTasks && economy.pickDailyTasks) {
        save.syncDailyTasks(todayKey, economy.pickDailyTasks(todayKey, 0));
      }
      const state = save ? save.get() : null;
      const taskIds = state && state.living && Array.isArray(state.living.tasks) ? state.living.tasks : [];
      const streak = save && save.getStreak ? save.getStreak() : 0;
      const allClaimed = taskIds.length > 0 && taskIds.every((id) => save && save.isTaskClaimed(id));
      const coinMult = economy.getHouseCoinMultiplier(save ? save.getUpgradeLevel('house') : 1);

      els.modalBadge.className = 'modal-badge badge-tasks';
      els.modalIcon.className = 'modal-icon-box icon-tasks';
      els.modalIcon.innerHTML = ctx.icons.sign;
      els.modalTitle.textContent = target ? target.title : 'Island Task Board';
      els.modalSubtitle.textContent = streak > 0 ? `Daily Tasks & Travel • ${streak} Day Streak` : 'Daily Tasks & Fast Travel';
      els.modalBadge.textContent = streak > 0 ? `${streak} DAY STREAK` : 'DAILY TASKS';

      let html = `<div class="milestone-heading">Today’s Sanctuary Tasks</div><div class="task-list">`;
      taskIds.forEach((tid) => {
        const def = economy.getDailyTaskDef ? economy.getDailyTaskDef(tid) : null;
        if (!def) return;
        const cur = save && save.getTaskProgress ? Math.min(def.target, save.getTaskProgress(tid)) : 0;
        const claimed = !!(save && save.isTaskClaimed && save.isTaskClaimed(tid));
        const ready = !claimed && cur >= def.target;
        const pct = def.target > 0 ? Math.min(100, Math.round((cur / def.target) * 100)) : 0;
        const rewardCoins = Math.round(def.coins * coinMult);
        const bonusRes = def.bonusResource && economy.RESOURCES[def.bonusResource] ? economy.RESOURCES[def.bonusResource].shortName : '';
        html += `
          <div class="task-card ${ready ? 'is-ready' : claimed ? 'is-claimed' : ''}">
            <div class="task-head">
              <div class="task-info">
                <div class="shop-item-title">${def.title}</div>
                <div class="shop-item-desc">${def.desc} • +${rewardCoins}g • +${def.xp}% XP${bonusRes ? ` • +1 ${bonusRes}` : ''}</div>
              </div>
              ${
                claimed
                  ? `<span class="milestone-status">DONE</span>`
                  : `<button class="milestone-btn" type="button" data-panel-action="claim-task" data-task-id="${def.id}" ${ready ? '' : 'disabled'}>${ready ? 'Claim!' : `${cur}/${def.target}`}</button>`
              }
            </div>
            <div class="task-progress-track" aria-hidden="true"><div class="task-progress-fill" style="width:${pct}%"></div></div>
          </div>`;
      });
      html += `</div>`;

      if (allClaimed) {
        html += `<div class="creature-back-row" style="margin-top:8px"><button class="menu-action-btn primary" type="button" data-panel-action="refresh-tasks">New Daily Tasks (Free)</button></div>`;
      }

      if (Array.isArray(economy.FAST_TRAVEL_SPOTS)) {
        html += `<div class="milestone-heading" style="margin-top:12px">Fast Travel Waypoints</div><div class="travel-grid">`;
        economy.FAST_TRAVEL_SPOTS.forEach((sp) => {
          html += `
            <button class="travel-chip" type="button" data-panel-action="travel-to" data-spot-id="${sp.id}">
              <strong>${sp.name}</strong>
              <span>${sp.desc}</span>
            </button>`;
        });
        html += `</div>`;
      }

      html += `
        <div class="sanctuary-footer" style="margin-top:10px">
          <button class="menu-action-btn" type="button" data-panel-action="open-shop">Meadow Market</button>
          <button class="menu-action-btn" type="button" data-sanctuary-action="open-sanctuary">Sanctuary</button>
        </div>`;

      els.modalBody.innerHTML = html;
    }

    function handleAction(btn, ctx) {
      const action = btn.getAttribute('data-panel-action');
      if (!action) return false;

      if (action === 'shop-tab') {
        shopTab = btn.getAttribute('data-tab') || 'supplies';
        audio.playClick();
        ctx.openShop(true);
        return true;
      }
      if (action === 'open-shop') {
        const tab = btn.getAttribute('data-tab');
        if (tab) shopTab = tab;
        audio.playClick();
        ctx.openShop(true);
        return true;
      }
      if (action === 'open-hatchery') {
        ctx.openHatchery();
        return true;
      }
      if (action === 'sell-res' && save) {
        const rid = btn.getAttribute('data-res-id');
        const res = economy.RESOURCES[rid];
        if (!res || save.getResourceCount(rid) <= 0) return true;
        save.addResource(rid, -1);
        const mult = economy.getHouseCoinMultiplier(save.getUpgradeLevel('house'));
        const payout = Math.round(res.sellValue * mult);
        save.awardHatchReward(payout, 2);
        if (ctx.onTaskEvent) ctx.onTaskEvent('market', 1);
        audio.playPurchase();
        ctx.syncAll();
        ctx.showToast(`Sold 1 ${res.shortName} for +${payout}g!`);
        ctx.openShop(true);
        return true;
      }
      if (action === 'turn-in-crate' && save) {
        const crate = economy.HARVEST_CRATE;
        if (!save.spendResources(crate.cost)) return true;
        const mult = economy.getHouseCoinMultiplier(save.getUpgradeLevel('house'));
        const payout = Math.round(crate.rewardCoins * mult);
        const rw = save.awardHatchReward(payout, crate.rewardXp);
        if (ctx.onTaskEvent) ctx.onTaskEvent('market', 1);
        audio.playUpgrade();
        ctx.syncAll();
        ctx.showToast(
          rw.levelsGained > 0
            ? `Harvest Crate filled! +${payout}g • Level Up!`
            : `Harvest Crate filled! +${payout}g • +${crate.rewardXp}% XP`
        );
        ctx.openShop(true);
        return true;
      }
      if (action === 'buy-item' && save) {
        const itemId = btn.getAttribute('data-item-id');
        const item = economy.SHOP_ITEMS.find((x) => x.id === itemId);
        if (!item || !save.spendCoins(item.coinCost)) return true;
        save.addResource(item.id, 1);
        audio.playPurchase();
        ctx.syncAll();
        ctx.showToast(`Bought 1 ${item.name}!`);
        ctx.openShop(true);
        return true;
      }
      if (action === 'craft-item' && save) {
        const itemId = btn.getAttribute('data-item-id');
        const item = economy.SHOP_ITEMS.find((x) => x.id === itemId);
        if (!item || !save.spendResources(item.craftCost)) return true;
        save.addResource(item.id, 1);
        audio.playForage();
        ctx.syncAll();
        ctx.showToast(`Crafted 1 ${item.name}!`);
        ctx.openShop(true);
        return true;
      }
      if (action === 'buy-decor' && save) {
        const decorId = btn.getAttribute('data-decor-id');
        const decor = economy.DECOR_ITEMS.find((d) => d.id === decorId);
        if (!decor || save.hasDecor(decor.id)) return true;
        if (!canAffordFull(decor.coinCost, decor.resourceCost)) return true;
        if (!save.spendCoins(decor.coinCost)) return true;
        if (!save.spendResources(decor.resourceCost)) {
          save.awardHatchReward(decor.coinCost, 0);
          return true;
        }
        save.unlockDecor(decor.id);
        audio.playUpgrade();
        ctx.syncAll();
        ctx.showToast(`Placed ${decor.name} on Sunmeadow Isle!`);
        ctx.openShop(true);
        return true;
      }
      if (action === 'upgrade-building' && save) {
        const bId = btn.getAttribute('data-building-id');
        const cur = save.getUpgradeLevel(bId);
        const next = economy.getNextUpgrade(bId, cur);
        if (!next || !canAffordFull(next.coinCost, next.resourceCost)) return true;
        if (!save.spendCoins(next.coinCost)) return true;
        if (!save.spendResources(next.resourceCost)) {
          save.awardHatchReward(next.coinCost, 0);
          return true;
        }
        save.setUpgradeLevel(bId, next.level);
        audio.playUpgrade();
        ctx.syncAll();
        ctx.showToast(`Upgraded to ${next.name} (LV ${next.level})!`);
        if (ctx.activeModalType === 'house') ctx.openHouse();
        else ctx.openShop(true);
        return true;
      }
      if (action === 'open-tasks') {
        audio.playClick();
        if (ctx.openTasks) ctx.openTasks(true);
        return true;
      }
      if (action === 'claim-task' && save) {
        const tid = btn.getAttribute('data-task-id');
        const def = economy.getDailyTaskDef ? economy.getDailyTaskDef(tid) : null;
        if (!def || save.isTaskClaimed(tid) || save.getTaskProgress(tid) < def.target) return true;
        const todayKey = economy.getTodayKey ? economy.getTodayKey() : '2026-01-01';
        if (save.claimDailyTask(tid, todayKey)) {
          const mult = economy.getHouseCoinMultiplier(save.getUpgradeLevel('house'));
          const payout = Math.round(def.coins * mult);
          const rw = save.awardHatchReward(payout, def.xp);
          if (def.bonusResource) save.addResource(def.bonusResource, 1);
          if (audio.playTaskClaim) audio.playTaskClaim();
          else audio.playUpgrade();
          ctx.syncAll();
          const bonusTxt = def.bonusResource && economy.RESOURCES[def.bonusResource] ? ` • +1 ${economy.RESOURCES[def.bonusResource].shortName}` : '';
          ctx.showToast(
            rw.levelsGained > 0
              ? `${def.title} claimed! +${payout}g • Level Up!`
              : `${def.title} claimed! +${payout}g${bonusTxt}`
          );
          if (ctx.openTasks) ctx.openTasks(true);
        }
        return true;
      }
      if (action === 'refresh-tasks' && save) {
        const todayKey = economy.getTodayKey ? economy.getTodayKey() : '2026-01-01';
        if (save.refreshDailyTasks && economy.pickDailyTasks && save.refreshDailyTasks(todayKey, economy.pickDailyTasks)) {
          audio.playClick();
          ctx.syncAll();
          ctx.showToast('Fresh set of daily tasks posted!');
          if (ctx.openTasks) ctx.openTasks(true);
        }
        return true;
      }
      if (action === 'travel-to') {
        const sid = btn.getAttribute('data-spot-id');
        const spot = economy.FAST_TRAVEL_SPOTS && economy.FAST_TRAVEL_SPOTS.find((x) => x.id === sid);
        if (spot && ctx.onTravelTo) {
          ctx.onTravelTo(spot);
        }
        return true;
      }
      return false;
    }

    return {
      getResSvg,
      pouchHtml,
      renderShopView,
      renderHouseUpgradeView,
      renderTaskBoardView,
      handleAction,
      setShopTab(t) {
        shopTab = t || 'supplies';
      },
    };
  }

  global.PHPanels = { createPanels, RES_SVGS };
})(window);
