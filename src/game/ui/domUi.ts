import type { EquipmentSlot, ItemQuality, MapId } from '../data/types';

export interface UiItem {
  id: string;
  name: string;
  quality: ItemQuality;
  slot?: EquipmentSlot;
  quantity: number;
  stats: string[];
  sellValue: number;
}

export interface UiSnapshot {
  playerName: string;
  level: number;
  hp: number;
  maxHp: number;
  xpPercent: number;
  gold: number;
  mapId: MapId;
  mapName: string;
  targetName: string;
  targetHpPercent: number;
  zoneSafety: '安全区' | '危险区';
  position: string;
  inventoryOpen: boolean;
  vendorOpen: boolean;
  selectedItemId?: string;
  inventory: UiItem[];
  equipped: Partial<Record<EquipmentSlot, UiItem>>;
  chat: { channel: string; text: string; tone: 'world' | 'system' | 'nearby' }[];
  hotbar: { key: string; label: string; count: number; cooldown: number }[];
  nearbyNames: string[];
}

export interface UiActions {
  onToggleInventory: () => void;
  onToggleVendor: () => void;
  onUsePotion: () => void;
  onReturnTown: () => void;
  onSelectItem: (itemId: string) => void;
  onEquipItem: (itemId: string) => void;
  onSellItem: (itemId: string) => void;
  onBuyPotion: () => void;
  onRepair: () => void;
}

export interface DomUi {
  update(snapshot: UiSnapshot): void;
  destroy(): void;
}

const qualityLabels: Record<ItemQuality, string> = {
  crude: '粗制',
  fine: '良品',
  blackIron: '玄铁',
  redPattern: '赤纹'
};

const slotLabels: Record<EquipmentSlot, string> = {
  weapon: '武器',
  armor: '衣服',
  helmet: '头盔',
  ring: '戒指',
  necklace: '项链'
};

export const createDomUi = (root: HTMLElement, actions: UiActions): DomUi => {
  root.innerHTML = `
    <section class="hud hud-player"></section>
    <section class="hud hud-target"></section>
    <section class="top-actions">
      <button type="button">活动</button>
      <button type="button">首充</button>
      <button type="button">福利</button>
      <button type="button">排行</button>
      <button type="button">邮件</button>
      <button type="button">帮助</button>
    </section>
    <section class="minimap"></section>
    <section class="chat-panel"></section>
    <section class="hotbar"></section>
    <section class="bottom-menu">
      <button data-action="inventory">背包</button>
      <button data-action="vendor">交易</button>
      <button data-action="potion">喝药</button>
      <button data-action="return">回城</button>
    </section>
    <section class="inventory-panel"></section>
    <section class="vendor-panel"></section>
  `;

  const playerHud = root.querySelector<HTMLElement>('.hud-player');
  const targetHud = root.querySelector<HTMLElement>('.hud-target');
  const topActions = root.querySelector<HTMLElement>('.top-actions');
  const minimap = root.querySelector<HTMLElement>('.minimap');
  const chat = root.querySelector<HTMLElement>('.chat-panel');
  const hotbar = root.querySelector<HTMLElement>('.hotbar');
  const menu = root.querySelector<HTMLElement>('.bottom-menu');
  const inventoryPanel = root.querySelector<HTMLElement>('.inventory-panel');
  const vendorPanel = root.querySelector<HTMLElement>('.vendor-panel');

  if (!playerHud || !targetHud || !topActions || !minimap || !chat || !hotbar || !menu || !inventoryPanel || !vendorPanel) {
    throw new Error('Failed to create DOM UI');
  }

  const clickHandler = (event: Event) => {
    const target = event.target as HTMLElement;
    const action = target.dataset.action;
    const itemId = target.dataset.itemId;
    if (action === 'inventory') actions.onToggleInventory();
    if (action === 'vendor') actions.onToggleVendor();
    if (action === 'potion') actions.onUsePotion();
    if (action === 'return') actions.onReturnTown();
    if (action === 'select-item' && itemId) actions.onSelectItem(itemId);
    if (action === 'equip-item' && itemId) actions.onEquipItem(itemId);
    if (action === 'sell-item' && itemId) actions.onSellItem(itemId);
    if (action === 'buy-potion') actions.onBuyPotion();
    if (action === 'repair') actions.onRepair();
  };

  root.addEventListener('click', clickHandler);

  const renderItem = (item: UiItem, selectedId?: string): string => {
    const slot = item.slot ? `<span>${slotLabels[item.slot]}</span>` : '<span>道具</span>';
    const quantity = item.quantity > 1 ? `<b>${item.quantity}</b>` : '';
    return `
      <button class="item-slot quality-${item.quality} ${selectedId === item.id ? 'selected' : ''}" data-action="select-item" data-item-id="${item.id}">
        <span class="item-icon">${item.name.slice(0, 1)}</span>
        <strong>${item.name}</strong>
        ${slot}
        ${quantity}
      </button>
    `;
  };

  const renderEquipment = (snapshot: UiSnapshot): string => {
    const slots: EquipmentSlot[] = ['weapon', 'armor', 'helmet', 'ring', 'necklace'];
    return slots
      .map((slot) => {
        const item = snapshot.equipped[slot];
        return `
          <div class="equip-row">
            <span>${slotLabels[slot]}</span>
            <strong>${item ? item.name : '未装备'}</strong>
          </div>
        `;
      })
      .join('');
  };

  const renderSelected = (snapshot: UiSnapshot): string => {
    const selected = snapshot.inventory.find((item) => item.id === snapshot.selectedItemId);
    if (!selected) {
      return '<div class="compare empty">选择一件装备查看属性</div>';
    }
    const current = selected.slot ? snapshot.equipped[selected.slot] : undefined;
    const currentStats = current ? current.stats.join(' / ') : '空槽位';
    const action = selected.slot ? `<button data-action="equip-item" data-item-id="${selected.id}">装备</button>` : '';
    return `
      <div class="compare">
        <div class="compare-col">
          <small>当前装备</small>
          <strong>${current ? current.name : '未装备'}</strong>
          <p>${currentStats}</p>
        </div>
        <div class="compare-col selected-gear">
          <small>选中装备</small>
          <strong>${selected.name}</strong>
          <p>${selected.stats.join(' / ') || qualityLabels[selected.quality]}</p>
          <span>售价 ${selected.sellValue}</span>
        </div>
        <div class="compare-actions">
          ${action}
          <button data-action="sell-item" data-item-id="${selected.id}">出售</button>
        </div>
      </div>
    `;
  };

  return {
    update(snapshot) {
      const hpPercent = Math.max(0, Math.round((snapshot.hp / snapshot.maxHp) * 100));
      playerHud.innerHTML = `
        <div class="portrait"></div>
        <div class="hud-main">
          <div class="hud-title"><strong>${snapshot.playerName}</strong><span>Lv.${snapshot.level}</span></div>
          <div class="bar hp"><span style="width:${hpPercent}%"></span><b>${snapshot.hp}/${snapshot.maxHp}</b></div>
          <div class="bar xp"><span style="width:${snapshot.xpPercent}%"></span><b>经验 ${snapshot.xpPercent}%</b></div>
          <div class="peace">${snapshot.zoneSafety}</div>
        </div>
      `;

      targetHud.innerHTML = `
        <div class="target-face"></div>
        <div class="hud-main">
          <div class="hud-title"><strong>${snapshot.targetName}</strong><span>${snapshot.targetHpPercent}%</span></div>
          <div class="bar target"><span style="width:${snapshot.targetHpPercent}%"></span><b>${snapshot.targetHpPercent}%</b></div>
          <div class="stance">中立</div>
        </div>
      `;

      minimap.innerHTML = `
        <div class="minimap-head"><strong>${snapshot.mapName}</strong><span>${snapshot.zoneSafety}</span></div>
        <div class="minimap-field">
          ${snapshot.nearbyNames.slice(0, 12).map((_, index) => `<i style="left:${12 + (index * 23) % 180}px;top:${22 + (index * 31) % 112}px"></i>`).join('')}
          <b></b>
        </div>
        <div class="coords">${snapshot.position}</div>
      `;

      chat.innerHTML = `
        <div class="tabs"><button>综合</button><button>世界</button><button>行会</button><button>队伍</button><button>私聊</button></div>
        <div class="messages">
          ${snapshot.chat
            .slice(-8)
            .map((line) => `<p class="${line.tone}"><span>[${line.channel}]</span>${line.text}</p>`)
            .join('')}
        </div>
        <div class="chat-input"><button>世界</button><input value="" placeholder="请输入聊天内容..." /><button>发送</button></div>
      `;

      hotbar.innerHTML = snapshot.hotbar
        .map(
          (slot) => `
            <button title="${slot.label}" data-action="${slot.label.includes('回血') ? 'potion' : slot.label.includes('回城') ? 'return' : ''}">
              <small>${slot.key}</small>
              <strong>${slot.label.slice(0, 2)}</strong>
              <span>${slot.count}</span>
            </button>
          `
        )
        .join('');

      inventoryPanel.classList.toggle('open', snapshot.inventoryOpen);
      inventoryPanel.innerHTML = `
        <header><strong>背包</strong><button data-action="inventory">×</button></header>
        <div class="bag-tabs"><button>背包一</button><button>背包二</button><button>任务</button></div>
        <div class="bag-grid">${snapshot.inventory.map((item) => renderItem(item, snapshot.selectedItemId)).join('')}</div>
        <footer><span>金币：${snapshot.gold.toLocaleString()}</span><button>整理</button></footer>
        <section class="equipment-block">
          <h3>当前装备</h3>
          ${renderEquipment(snapshot)}
        </section>
        ${renderSelected(snapshot)}
      `;

      vendorPanel.classList.toggle('open', snapshot.vendorOpen);
      vendorPanel.innerHTML = `
        <header><strong>赤土商铺</strong><button data-action="vendor">×</button></header>
        <p>补药、回城符和修理都在这里。卖掉杂物后再出城，路会轻很多。</p>
        <div class="vendor-actions">
          <button data-action="buy-potion">购买回血药</button>
          <button data-action="repair">修理装备</button>
        </div>
      `;
    },
    destroy() {
      root.removeEventListener('click', clickHandler);
      root.innerHTML = '';
    }
  };
};

