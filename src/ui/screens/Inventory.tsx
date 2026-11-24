import { useState } from 'react';
import { useGame, useSave } from '../GameContext';
import { Btn, Crystals, Panel, ScreenHeader } from '../components/common';
import { Avatar } from '../art/Avatar';
import { ITEMS, ITEM_MAP, SLOT_NAMES } from '../../game/data/items';
import { equipmentBonus, playerStats, SKILLS, xpToNext, LEVEL_REWARDS } from '../../game/systems/progression';
import type { Appearance, ItemDef, ItemSlot } from '../../game/types';
import { EDU_LEVELS } from '../../game/types';
import { sfx } from '../sound';
import { T } from '../../game/i18n';

const RARITY: Record<string, string> = { 'zwykły': T('zwykły', 'common'), 'rzadki': T('rzadki', 'rare'), 'epicki': T('epicki', 'epic'), 'legendarny': T('legendarny', 'legendary') };
const SLOTS: ItemSlot[] = ['wand', 'book', 'amulet', 'cloak', 'ring'];

function bonusText(it: ItemDef) {
  const b = it.bonus;
  if (!b) return '';
  return [b.atk && T(`+${b.atk} atak`, `+${b.atk} attack`), b.def && T(`+${b.def} obrona`, `+${b.def} defence`), b.hp && `+${b.hp} HP`, b.mp && `+${b.mp} MP`, b.xpPct && `+${b.xpPct}% XP`, b.freeHints && T(`${b.freeHints} darmowe podpowiedzi w walce`, `${b.freeHints} free hints in battle`)].filter(Boolean).join(', ');
}

export function InventoryScreen() {
  const { update } = useGame();
  const save = useSave();
  const [tab, setTab] = useState<'eq' | 'shop'>('eq');
  const owned = Object.entries(save.inventory).filter(([, n]) => n > 0).map(([id, n]) => ({ it: ITEM_MAP[id], n })).filter((x) => x.it);
  const equipables = owned.filter((x) => SLOTS.includes(x.it.type as ItemSlot));
  const consumables = owned.filter((x) => x.it.type === 'potion' || x.it.type === 'crystal');
  const equip = (it: ItemDef) => update((d) => {
    const slot = it.type as ItemSlot;
    const prev = d.equipped[slot];
    if (prev) d.inventory[prev] = (d.inventory[prev] ?? 0) + 1;
    d.equipped[slot] = it.id;
    d.inventory[it.id]--;
    if (d.inventory[it.id] <= 0) delete d.inventory[it.id];
  });
  const unequip = (slot: ItemSlot) => update((d) => { const id = d.equipped[slot]; if (!id) return; d.inventory[id] = (d.inventory[id] ?? 0) + 1; delete d.equipped[slot]; });
  const shop = ITEMS.filter((i) => i.price);
  return (
    <div className="screen">
      <ScreenHeader title={T("Ekwipunek", "Inventory")} icon="🎒" back={{ id: 'hub' }}><Crystals n={save.crystals} /></ScreenHeader>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'eq'} className={tab === 'eq' ? 'on' : ''} onClick={() => setTab('eq')}>{T("Przedmioty", "Items")}</button>
        <button role="tab" aria-selected={tab === 'shop'} className={tab === 'shop' ? 'on' : ''} onClick={() => setTab('shop')}>{T("Sklep kosmetyczny", "Cosmetics shop")}</button>
      </div>
      {tab === 'eq' ? (
        <div className="grid-2">
          <Panel title={T("Założone", "Equipped")} icon="🧙">
            <div className="slots">
              {SLOTS.map((s) => {
                const id = save.equipped[s];
                const it = id ? ITEM_MAP[id] : null;
                return (
                  <div key={s} className={`slot rarity-${it?.rarity ?? 'none'}`}>
                    <span className="slot-label">{SLOT_NAMES[s]}</span>
                    {it ? <><span className="slot-icon" aria-hidden>{it.icon}</span><strong>{it.name}</strong><span className="small muted">{bonusText(it)}</span><Btn size="sm" variant="ghost" onClick={() => unequip(s)}>{T("Zdejmij", "Unequip")}</Btn></> : <span className="muted small">{T("— puste —", "— empty —")}</span>}
                  </div>
                );
              })}
            </div>
            <p className="small muted">{T("Przedmioty dają niewielkie bonusy, ale nie zastąpią rozwiązywania zadań.", "Items give small bonuses, but they never replace solving tasks.")}</p>
          </Panel>
          <div>
            <Panel title={T("Plecak", "Backpack")} icon="🎒">
              {equipables.length === 0 && <p className="muted">{T("Brak przedmiotów do założenia. Zdobywaj je w misjach!", "No items to equip. Earn them in missions!")}</p>}
              <div className="item-list">
                {equipables.map(({ it, n }) => (
                  <div key={it.id} className={`item rarity-${it.rarity}`}>
                    <span className="item-icon" aria-hidden>{it.icon}</span>
                    <div><strong>{it.name}</strong> {n > 1 && <span className="tag">×{n}</span>}<div className="small muted">{SLOT_NAMES[it.type]} · {RARITY[it.rarity]} · {bonusText(it)}</div><div className="small">{it.desc}</div></div>
                    <Btn size="sm" onClick={() => equip(it)}>{T("Załóż", "Equip")}</Btn>
                  </div>
                ))}
              </div>
            </Panel>
            <Panel title={T("Mikstury i kryształy", "Potions and crystals")} icon="🧪">
              {consumables.length === 0 && <p className="muted">{T("Brak mikstur.", "No potions.")}</p>}
              <div className="item-list">
                {consumables.map(({ it, n }) => (
                  <div key={it.id} className={`item rarity-${it.rarity}`}><span className="item-icon" aria-hidden>{it.icon}</span><div><strong>{it.name}</strong> <span className="tag">×{n}</span><div className="small">{it.desc}{T(" Użyj w czasie walki.", " Use it during battle.")}</div></div></div>
                ))}
              </div>
            </Panel>
          </div>
        </div>
      ) : (
        <Panel title={T("Sklep Akademii", "Academy Shop")} icon="🛍️">
          <p className="muted small">{T("Za Kryształy Wiedzy kupisz wyłącznie elementy wyglądu. Bez prawdziwych pieniędzy – zawsze.", "Crystals of Knowledge buy appearance items only. No real money – ever.")}</p>
          <div className="shop">
            {shop.map((it) => {
              const has = save.ownedCosmetics.includes(it.id);
              const cant = save.crystals < (it.price ?? 0);
              return (
                <div key={it.id} className={`shop-item rarity-${it.rarity}`}>
                  <span className="item-icon" aria-hidden>{it.icon}</span>
                  <strong>{it.name}</strong>
                  <span className="small">{it.desc}</span>
                  {has ? <span className="tag">{T("Posiadasz ✔", "Owned ✔")}</span> : (
                    <Btn size="sm" variant="gold" disabled={cant} onClick={() => update((d, ev) => {
                      if (d.crystals < (it.price ?? 0) || d.ownedCosmetics.includes(it.id)) return;
                      d.crystals -= it.price ?? 0; d.ownedCosmetics.push(it.id); sfx('coin');
                      ev.push({ type: 'item', id: it.id, name: it.name, icon: it.icon });
                    })}>💎 {it.price}</Btn>
                  )}
                </div>
              );
            })}
          </div>
        </Panel>
      )}
    </div>
  );
}

const PART_NAMES: Record<keyof Appearance, string> = { robe: T('Szata', 'Robe'), hat: T('Nakrycie głowy', 'Headwear'), aura: 'Aura', pet: T('Chowaniec', 'Companion'), spell: T('Efekt zaklęć', 'Spell effect') };

export function CharacterScreen() {
  const { update, go } = useGame();
  const save = useSave();
  const st = playerStats(save);
  const eb = equipmentBonus(save);
  const cos = save.ownedCosmetics.map((id) => ITEM_MAP[id]).filter((i) => i?.cosmetic);
  const nextReward = Object.entries(LEVEL_REWARDS).find(([lv]) => +lv > save.level);
  return (
    <div className="screen">
      <ScreenHeader title={T("Profil postaci", "Character profile")} icon="🧙" back={{ id: 'hub' }} />
      <div className="grid-2">
        <Panel className="char-card">
          <Avatar look={save.appearance} size={190} />
          <h2>{save.name}</h2>
          <p className="muted">{EDU_LEVELS[save.eduLevel].name}{T(" · poziom ", " · level ")}{save.level} · {save.xp}/{xpToNext(save.level)} XP</p>
          <table className="stat-table"><tbody>
            <tr><th>{T("❤️ Zdrowie", "❤️ Health")}</th><td>{st.maxHp}{eb.hp ? ` (+${eb.hp})` : ''}</td></tr>
            <tr><th>🔷 Mana</th><td>{st.maxMp}{eb.mp ? ` (+${eb.mp})` : ''}</td></tr>
            <tr><th>{T("⚔️ Atak", "⚔️ Attack")}</th><td>{st.atk}{eb.atk ? ` (+${eb.atk})` : ''}</td></tr>
            <tr><th>{T("🛡️ Obrona", "🛡️ Defence")}</th><td>{st.def}{eb.def ? ` (+${eb.def})` : ''}</td></tr>
            <tr><th>📈 Bonus XP</th><td>{st.xpPct}%</td></tr>
            <tr><th>{T("💡 Darmowe podpowiedzi w walce", "💡 Free hints in battle")}</th><td>{st.freeHints}</td></tr>
          </tbody></table>
          {nextReward && <p className="small">{T(`Następna nagroda (poziom ${nextReward[0]}): `, `Next reward (level ${nextReward[0]}): `)}{nextReward[1].text}</p>}
          <Btn variant="secondary" onClick={() => go({ id: 'inventory' })}>{T("🎒 Ekwipunek", "🎒 Inventory")}</Btn>
        </Panel>
        <div>
          <Panel title={T("Umiejętności", "Skills")} icon="✨">
            <div className="skill-list">
              {SKILLS.map((s) => (
                <div key={s.id} className={`skill-row ${save.level < s.minLevel ? 'locked' : ''}`}>
                  <span className="skill-icon" aria-hidden>{save.level < s.minLevel ? '🔒' : s.icon}</span>
                  <div><strong>{s.name}</strong> <span className="small muted">{s.mp ? `${s.mp} MP` : T('bez many', 'no mana')}{T(" · od poziomu ", " · from level ")}{s.minLevel}</span><div className="small">{s.desc}</div></div>
                </div>
              ))}
            </div>
          </Panel>
          <Panel title={T("Wygląd", "Appearance")} icon="🎨">
            {(Object.keys(PART_NAMES) as (keyof Appearance)[]).map((part) => (
              <div key={part} className="look-row">
                <span className="look-label">{PART_NAMES[part]}</span>
                <div className="look-options">
                  {cos.filter((c) => c.cosmetic!.part === part).map((c) => {
                    const on = save.appearance[part] === c.cosmetic!.value;
                    return <button key={c.id} className={`look-opt ${on ? 'on' : ''}`} aria-pressed={on} title={c.desc} onClick={() => update((d) => { d.appearance[part] = c.cosmetic!.value; })}>
                      {part === 'robe' ? <span className="swatch" style={{ background: c.cosmetic!.value }} /> : <span aria-hidden>{c.icon}</span>} {c.name}
                    </button>;
                  })}
                </div>
              </div>
            ))}
          </Panel>
        </div>
      </div>
    </div>
  );
}
