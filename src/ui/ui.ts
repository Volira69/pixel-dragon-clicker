import { ACHIEVEMENTS, ACHIEVEMENT_GROUPS } from '../data/achievements';
import { BUILDINGS, BUILDING_BY_ID } from '../data/buildings';
import { ETERNALS } from '../data/eternal';
import { EVENT_BY_ID } from '../data/events';
import { CLASSIC_LAST_STAGE, PRESTIGE_MIN_RUN_GOLD, STAGES } from '../data/stages';
import { NON_ROOT_NODE_COUNT, TREE_BRANCHES, TREE_LANES, TREE_NODE_BY_ID, TREE_NODES } from '../data/tree';
import type { BuildingId, CatchResult, EventDef, GameEvent, IconName, QuantityMode, TreeNodeDef } from '../game/types';
import { drawIconCanvas } from '../art/icons';
import { getDragonCanvas } from '../art/dragons';
import { clamp, formatClock, formatDuration, formatNumber, formatPercent, formatRate, plural } from '../game/format';
import { SoundManager } from '../game/audio';
import { GameEngine } from '../game/engine';
import { Scene } from '../scene';

type TabId = 'shop' | 'eternal' | 'rewards';

interface ToastOptions {
  title: string;
  sub?: string;
  icon?: IconName;
  tone?: 'good' | 'info' | 'bad' | 'star';
  duration?: number;
}

const QTY_MODES: { id: QuantityMode; label: string }[] = [
  { id: '1', label: '×1' },
  { id: '10', label: '×10' },
  { id: 'max', label: 'МАКС' },
];

const TAB_IDS: TabId[] = ['shop', 'eternal', 'rewards'];

const PORTRAIT_BG = [
  'linear-gradient(160deg,#4a3a7e 0%,#f08c89 100%)',
  'linear-gradient(160deg,#3d8fd0 0%,#ffe9a0 100%)',
  'linear-gradient(160deg,#e0a13c 0%,#6d5bc4 100%)',
  'linear-gradient(160deg,#4f236f 0%,#ff7a52 100%)',
  'linear-gradient(160deg,#10184a 0%,#4b6fd0 100%)',
  'linear-gradient(160deg,#160b4a 0%,#c04ab2 100%)',
  'linear-gradient(160deg,#062a3d 0%,#8ff2ff 100%)',
  'linear-gradient(160deg,#3a0f5c 0%,#ff9ad6 100%)',
  'linear-gradient(160deg,#7a5a1a 0%,#fff3c4 100%)',
  'linear-gradient(160deg,#060a30 0%,#c9a35a 100%)',
  'linear-gradient(160deg,#1a0a2e 0%,#ffb347 100%)',
];

/** Icon shown in the toast when a background event appears. */
const EVENT_ICON: Record<string, IconName> = {
  bird: 'feather',
  beetle: 'coin',
  firefly: 'sun',
  meteor: 'flame',
  spirit: 'gem',
  wishstar: 'star',
  rain: 'flame',
  vein: 'crown',
  whale: 'moon',
};

const BRANCH_COLOR: Record<string, string> = {
  root: '#fff0b0',
  claw: '#ff8a6b',
  wealth: '#ffc83d',
  horde: '#5fe0c4',
};

// Tree layout: three branches, each with three lanes (spine, side, side).
const TREE_W = 2600;
const TREE_H = 1050;
const NODE_W = 158;
const NODE_H = 58;
const LANE_STEP = 140;
const BRANCH_X: Record<string, number> = { claw: 8, wealth: 580, horde: 1152 };
const ROOT_X = 686;
const ROOT_Y = 10;
const ROW_Y0 = 126;
const ROW_STEP = 66;

const SVG_TREE =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="7" y="11" width="2" height="4"/><rect x="6" y="2" width="4" height="2"/><rect x="4" y="4" width="8" height="2"/><rect x="3" y="6" width="10" height="2"/><rect x="4" y="8" width="8" height="2"/><rect x="6" y="10" width="4" height="1"/></svg>';
const SVG_SOUND_ON =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z"/><rect x="10" y="5" width="2" height="6"/><rect x="12" y="3" width="2" height="10"/></svg>';
const SVG_SOUND_OFF =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z"/><rect x="10" y="5" width="2" height="2"/><rect x="12" y="7" width="2" height="2"/><rect x="14" y="9" width="2" height="2"/><rect x="12" y="11" width="2" height="2"/><rect x="10" y="13" width="2" height="2"/></svg>';

function starWord(n: number): string {
  return plural(n, 'звезда', 'звезды', 'звёзд');
}

export class UI {
  readonly engine: GameEngine;
  readonly audio: SoundManager;
  readonly scene: Scene;

  private app: HTMLElement;
  private stageEl: HTMLElement;
  private canvas: HTMLCanvasElement;
  private panelBody: HTMLElement;
  private tutorialEl: HTMLElement;
  private critFlash: HTMLElement;
  private toastsEl: HTMLElement;
  private treeCanvas: HTMLElement;
  private treeScroll: HTMLElement;
  private treeHintEl: HTMLElement;
  private treeProgressEl: HTMLElement;
  private evolutionEl: HTMLElement;
  private evoPortrait: HTMLCanvasElement;
  private evoName: HTMLElement;
  private evoLore: HTMLElement;

  private goldEl: HTMLElement;
  private incomeEl: HTMLElement;
  private buffPill: HTMLElement;
  private buffText: HTMLElement;
  private buffBar: HTMLElement;
  private buffTime: HTMLElement;
  private buffVisible = false;
  private soundBtn: HTMLButtonElement;
  private soundIco: HTMLElement;
  private soundLabel: HTMLElement;
  private qIncome: HTMLElement;
  private qClick: HTMLElement;
  private qCrit: HTMLElement;
  private qBuild: HTMLElement;
  private portraitWrap: HTMLElement;
  private portraitCanvas: HTMLCanvasElement;
  private stageEyebrow: HTMLElement;
  private stageNameEl: HTMLElement;
  private stageEpithetEl: HTMLElement;
  private stageBar: HTMLElement;
  private stageNext: HTMLElement;
  private saveStateEl: HTMLElement;
  private offlineTimeEl: HTMLElement;
  private offlineGoldEl: HTMLElement;
  private offlineMetaEl: HTMLElement;
  private prestigeStarsEl: HTMLElement;
  private prestigeLegacyNowEl: HTMLElement;
  private prestigeLegacyNextEl: HTMLElement;

  private tab: TabId = 'shop';
  private qty: QuantityMode = '1';
  private builtKey = '';
  private started = false;
  private refreshScheduled = false;

  private scrollPos: Record<TabId, number> = { shop: 0, eternal: 0, rewards: 0 };
  private activeModal: string | null = null;
  private lastFocus: HTMLElement | null = null;
  private lastPortraitStage = -1;
  private lastTutorialKey = '';
  private lastSaveText = '';
  private lastSaveOk = true;
  private treeKey = '';
  private treeHintNode: string | null = null;
  private treeHintMessage: string | null = null;
  private treeScrollLeft = 0;
  private treeScrollTop = 0;
  private helpOverOffline = false;
  private evoTimer = 0;

  constructor(engine: GameEngine, audio: SoundManager) {
    this.engine = engine;
    this.audio = audio;
    const root = document.getElementById('app');
    if (!root) throw new Error('UI root #app is missing');
    this.app = root;
    this.app.innerHTML = this.shellHtml();

    this.stageEl = this.must('stage');
    this.canvas = this.must('scene');
    this.panelBody = this.must('panelBody');
    this.tutorialEl = this.must('tutorial');
    this.critFlash = this.must('critFlash');
    this.toastsEl = this.must('toasts');
    this.treeCanvas = this.must('treeCanvas');
    this.treeScroll = this.must('treeScroll');
    this.treeHintEl = this.must('treeHint');
    this.treeProgressEl = this.must('treeProgress');
    this.evolutionEl = this.must('evolution');
    this.evoPortrait = this.must('evoPortrait');
    this.evoName = this.must('evoName');
    this.evoLore = this.must('evoLore');

    this.goldEl = this.must('goldValue');
    this.incomeEl = this.must('incomeValue');
    this.buffPill = this.must('buffPill');
    this.buffText = this.must('buffText');
    this.buffBar = this.must('buffBar');
    this.buffTime = this.must('buffTime');
    this.soundBtn = this.must('soundBtn');
    this.soundIco = this.must('soundIco');
    this.soundLabel = this.must('soundLabel');
    this.qIncome = this.must('qIncome');
    this.qClick = this.must('qClick');
    this.qCrit = this.must('qCrit');
    this.qBuild = this.must('qBuild');
    this.portraitWrap = this.must('stagePortraitWrap');
    this.portraitCanvas = this.must('stagePortrait');
    this.stageEyebrow = this.must('stageEyebrow');
    this.stageNameEl = this.must('stageName');
    this.stageEpithetEl = this.must('stageEpithet');
    this.stageBar = this.must('stageBar');
    this.stageNext = this.must('stageNext');
    this.saveStateEl = this.must('saveState');
    this.offlineTimeEl = this.must('offlineTime');
    this.offlineGoldEl = this.must('offlineGold');
    this.offlineMetaEl = this.must('offlineMeta');
    this.prestigeStarsEl = this.must('prestigeStars');
    this.prestigeLegacyNowEl = this.must('prestigeLegacyNow');
    this.prestigeLegacyNextEl = this.must('prestigeLegacyNext');

    this.scene = new Scene(this.canvas, this.stageEl, engine, audio, {
      onCrit: this.handleCrit,
      onEventSpawn: this.handleEventSpawn,
      onEventCatch: this.handleEventCatch,
    });
    this.bindEvents();
  }

  private must<T extends HTMLElement>(id: string): T {
    const el = this.app.querySelector<T>(`#${id}`);
    if (!el) throw new Error(`UI element #${id} is missing`);
    return el;
  }

  /* ───────────────────────────── lifecycle ────────────────────────────── */

  start(): void {
    this.started = true;
    this.scene.start();
    this.paintIcons(document);
    this.refresh(true);
    window.setInterval(() => this.refresh(), 100);
    if (this.engine.offlineOffer) this.openOffline();
  }

  private scheduleRefresh(): void {
    if (!this.started || this.refreshScheduled) return;
    this.refreshScheduled = true;
    requestAnimationFrame(() => {
      this.refreshScheduled = false;
      this.refresh();
    });
  }

  /* ───────────────────────────── HTML shell ───────────────────────────── */

  private shellHtml(): string {
    return `
      <section class="stage" id="stage" aria-label="Сцена с драконом">
        <canvas id="scene" tabindex="0" role="button" aria-label="Дракон. Нажмите, чтобы добыть золото. Пробел тоже работает."></canvas>
        <div class="crit-flash" id="critFlash" aria-hidden="true"></div>
        <header class="hud">
          <div class="brand">
            <div class="brand-badge"><canvas class="icon-canvas" data-icon="root" aria-hidden="true"></canvas></div>
            <div class="brand-text">
              <div class="brand-title">ЗОЛОТАЯ ЛАПА</div>
              <div class="brand-sub">питомник древних драконов</div>
            </div>
          </div>
          <div class="wallet" title="Ваше золото и доход в секунду">
            <div class="wallet-main">
              <span class="wallet-coin"><canvas class="icon-canvas" data-icon="coin" aria-hidden="true"></canvas></span>
              <span class="wallet-gold" id="goldValue">0</span>
            </div>
            <div class="wallet-rate" id="incomeValue">0/с</div>
          </div>
          <div class="buff-pill" id="buffPill" hidden title="Временный бонус к золоту за клик">
            <span class="buff-pill-top"><span class="buff-pill-text" id="buffText">×2 КЛИК</span><span class="buff-pill-time" id="buffTime">30 с</span></span>
            <span class="buff-pill-bar"><i id="buffBar"></i></span>
          </div>
          <div class="hud-actions">
            <button class="px-btn gold js-open-tree" id="treeBtn" type="button" title="Древо дракона (клавиша T)">
              <span class="btn-ico">${SVG_TREE}</span><span class="btn-label">ДРЕВО</span>
            </button>
            <button class="px-btn" id="soundBtn" type="button" aria-pressed="true" title="Включить или выключить звук">
              <span class="btn-ico" id="soundIco">${SVG_SOUND_ON}</span><span class="btn-label" id="soundLabel">ЗВУК ВКЛ</span>
            </button>
            <button class="px-btn icon-only" id="helpBtn" type="button" title="Как играть" aria-label="Как играть">?</button>
          </div>
        </header>

        <div class="evolution" id="evolution" hidden aria-live="polite">
          <canvas id="evoPortrait" aria-hidden="true"></canvas>
          <div class="evo-kicker">ЭВОЛЮЦИЯ!</div>
          <div class="evo-name" id="evoName"></div>
          <div class="evo-lore" id="evoLore"></div>
        </div>
        <div class="tutorial" id="tutorial" hidden></div>
      </section>

      <aside class="panel" aria-label="Управление питомником">
        <div class="panel-head">
          <div class="stage-strip">
            <div class="stage-portrait" id="stagePortraitWrap">
              <canvas id="stagePortrait" aria-hidden="true"></canvas>
            </div>
            <div class="stage-info">
              <div class="stage-eyebrow" id="stageEyebrow">СТАДИЯ 1 ИЗ 11</div>
              <div class="stage-title"><span id="stageName">Яйцо</span><span class="stage-epithet" id="stageEpithet">Тихая кладка</span></div>
              <div class="bar" aria-hidden="true"><div class="bar-fill" id="stageBar"></div></div>
              <div class="stage-next" id="stageNext"></div>
            </div>
          </div>
          <div class="tabs" role="tablist" aria-label="Разделы игры">
            <button class="tab" type="button" role="tab" id="tabShop" data-tab="shop" aria-selected="true" aria-controls="panelBody">Лавка</button>
            <button class="tab" type="button" role="tab" id="tabEternal" data-tab="eternal" aria-selected="false" aria-controls="panelBody">Вечность</button>
            <button class="tab" type="button" role="tab" id="tabRewards" data-tab="rewards" aria-selected="false" aria-controls="panelBody">Награды</button>
          </div>
        </div>
        <div class="quick-stats" aria-label="Краткая статистика">
          <div class="qstat"><span>Доход</span><b id="qIncome">0/с</b></div>
          <div class="qstat"><span>Клик</span><b id="qClick">1</b></div>
          <div class="qstat"><span>Крит</span><b id="qCrit">5%</b></div>
          <div class="qstat"><span>Постройки</span><b id="qBuild">0</b></div>
        </div>
        <div class="panel-body" id="panelBody" role="tabpanel" aria-labelledby="tabShop" tabindex="0"></div>
        <footer class="panel-foot">
          <div class="save-state" id="saveWrap"><span class="save-dot" id="saveDot"></span><span id="saveState">Автосохранение включено</span></div>
          <button class="link-btn" type="button" data-action="help-offline">Оффлайн-награда?</button>
          <button class="link-btn danger" type="button" data-action="reset-open">Сбросить прогресс</button>
        </footer>
      </aside>

      <div class="toasts" id="toasts" aria-live="polite" aria-atomic="false"></div>

      <div class="modal" id="treeModal" data-modal hidden role="dialog" aria-modal="true" aria-labelledby="treeTitle">
        <div class="modal-backdrop" data-close></div>
        <div class="modal-card tree-card">
          <header class="modal-head">
            <div>
              <div class="modal-kicker">ПРОКАЧКА</div>
              <h2 id="treeTitle">Древо дракона</h2>
              <p class="modal-sub">Семь полос. Один очень жадный дракон. Нажмите на светящийся узел, чтобы купить его — некоторые узлы можно прокачивать несколько раз.</p>
            </div>
            <button class="px-btn icon-only modal-x" type="button" data-close aria-label="Закрыть древо">×</button>
          </header>
          <div class="tree-scroll" id="treeScroll"><div class="tree-canvas" id="treeCanvas"></div></div>
          <footer class="tree-foot"><span id="treeHint" class="tree-hint">Нажмите на узел, чтобы узнать, что он даёт.</span><span id="treeProgress" class="tree-progress"></span></footer>
        </div>
      </div>

      <div class="modal" id="offlineModal" data-modal hidden role="dialog" aria-modal="true" aria-labelledby="offlineTitle">
        <div class="modal-backdrop"></div>
        <div class="modal-card small-card offline-card">
          <div class="offline-art"><canvas class="icon-canvas" data-icon="coin" aria-hidden="true"></canvas><span class="offline-z z1">z</span><span class="offline-z z2">Z</span><span class="offline-z z3">z</span></div>
          <div class="modal-kicker">С ВОЗВРАЩЕНИЕМ</div>
          <h2 id="offlineTitle">Дракон скучал!</h2>
          <p class="modal-sub">Вас не было: <b id="offlineTime">—</b>. Дракон не терял времени даром и честно стерёг вашу казну.</p>
          <div class="offline-reward"><span>Накоплено золота</span><b id="offlineGold">+0</b></div>
          <p class="offline-meta" id="offlineMeta"></p>
          <div class="offline-explain">
            <div class="offline-explain-title">Как это посчитано</div>
            <div class="offline-formula" id="offlineFormula"></div>
            <ul class="offline-rules">
              <li>Дракон копит <b id="offlineRuleRate">50%</b> вашего дохода в секунду, пока игра закрыта.</li>
              <li>Лимит отсутствия — <b id="offlineRuleCap">8 ч</b>. Время сверх лимита не считается.</li>
              <li>Берётся доход, который был у вас перед уходом.</li>
              <li>«Сытое брюхо» даёт +10% и +2 ч за уровень, «Глубокий сон» — ещё +2 ч, навыки Древа — добавку к доле и лимиту.</li>
            </ul>
            <button class="link-btn offline-link" type="button" data-action="help-offline">Подробнее — в справке «Как играть»</button>
          </div>
          <button class="px-btn gold wide" type="button" data-action="offline-claim">ЗАБРАТЬ ЗОЛОТО</button>
        </div>
      </div>

      <div class="modal" id="prestigeModal" data-modal hidden role="dialog" aria-modal="true" aria-labelledby="prestigeTitle">
        <div class="modal-backdrop" data-close></div>
        <div class="modal-card small-card">
          <header class="modal-head">
            <div>
              <div class="modal-kicker">ПЕРЕРОЖДЕНИЕ</div>
              <h2 id="prestigeTitle">Начать новую жизнь?</h2>
            </div>
            <button class="px-btn icon-only modal-x" type="button" data-close aria-label="Закрыть">×</button>
          </header>
          <div class="modal-body">
            <p class="modal-sub">Дракон свернётся в яйцо, но сохранит самое ценное.</p>
            <div class="confirm-cols">
              <div class="confirm-box keep">
                <h4>Останется</h4>
                <ul><li>звёзды и вечные улучшения</li><li>награды и их бонус +3%</li><li>наследие: <b id="prestigeKeepLegacy">+20%</b> за каждое перерождение</li></ul>
              </div>
              <div class="confirm-box reset">
                <h4>Сбросится</h4>
                <ul><li>золото и постройки</li><li>Древо дракона</li><li>стадия роста дракона</li></ul>
              </div>
            </div>
            <div class="prestige-confirm-reward"><span>Вы получите</span><b id="prestigeStars">+0 звёзд</b></div>
            <div class="prestige-confirm-legacy">Наследие: <b id="prestigeLegacyNow">×1</b> <span>→</span> <b id="prestigeLegacyNext">×1,2</b></div>
          </div>
          <footer class="modal-actions">
            <button class="px-btn" type="button" data-close>ПОЗЖЕ</button>
            <button class="px-btn gold" type="button" data-action="prestige-confirm">ПЕРЕРОДИТЬСЯ</button>
          </footer>
        </div>
      </div>

      <div class="modal" id="resetModal" data-modal hidden role="dialog" aria-modal="true" aria-labelledby="resetTitle">
        <div class="modal-backdrop" data-close></div>
        <div class="modal-card small-card">
          <header class="modal-head">
            <div>
              <div class="modal-kicker">СБРОС</div>
              <h2 id="resetTitle">Начать с чистого листа?</h2>
            </div>
            <button class="px-btn icon-only modal-x" type="button" data-close aria-label="Закрыть">×</button>
          </header>
          <div class="modal-body">
            <p class="modal-sub">Исчезнет всё: золото, постройки, Древо, звёзды, вечные улучшения, награды и стадия дракона. Дракон снова станет яйцом и сделает вид, что не знает вас.</p>
            <p class="modal-warning">Отменить это нельзя. Настройка звука сохранится.</p>
          </div>
          <footer class="modal-actions">
            <button class="px-btn" type="button" data-close>ПЕРЕДУМАЛ</button>
            <button class="px-btn danger" type="button" data-action="reset-confirm">СБРОСИТЬ ВСЁ</button>
          </footer>
        </div>
      </div>

      <div class="modal" id="helpModal" data-modal hidden role="dialog" aria-modal="true" aria-labelledby="helpTitle">
        <div class="modal-backdrop" data-close></div>
        <div class="modal-card small-card help-card">
          <header class="modal-head">
            <div>
              <div class="modal-kicker">ИНСТРУКЦИЯ</div>
              <h2 id="helpTitle">Как играть</h2>
            </div>
            <button class="px-btn icon-only modal-x" type="button" data-close aria-label="Закрыть">×</button>
          </header>
          <div class="modal-body help-body">
            <ol class="help-list">
              <li><b>Кликайте по дракону.</b> Он стряхивает золотые чешуйки. Иногда клик критический — золота больше. На телефоне — касание, на клавиатуре — <kbd>Пробел</kbd>.</li>
              <li><b>Открывайте постройки через Древо дракона.</b> Кнопка «ДРЕВО» или клавиша <kbd>T</kbd>. Ветка «Стая» открывает постройки по очереди: сначала узел «Тёплый уголок» за 10 золота, и только после него в Лавке появляется «Тёплое гнездо». Каждая следующая постройка тоже сначала открывается узлом, а узлы-улучшения удваивают её доход.</li>
              <li><b>Покупайте постройки в «Лавке».</b> Они добывают золото сами. Переключатель ×1 / ×10 / МАКС помогает скупать оптом. Ветка «Коготь» усиливает клик и криты (там же — каждый 10-й клик-эхо), «Казна» — множители, скидки, оффлайн и события.</li>
              <li><b>Растите дракона.</b> Стадий 11: яйцо → дракончик → подросток → взрослый → древний → космический → кристальный → мифический → божественный → хранитель времён → первородный. Первые шесть видны уже в первом забеге, а стадии 7–11 достижимы и в первом забеге, но очень дороги: после 6-й стадии выгоднее переродиться — с наследием, звёздами и вечными улучшениями новые стадии приходят быстрее. Каждая стадия даёт +15% к золоту.</li>
              <li><b>Ловите фоновые события.</b> Над сценой летают золотая птица, жук-золотоед, светлячок удачи, золотой метеор, дух казны и звезда желаний. Кликните по ним, пока они не улетели: получите монеты или временный бонус к золоту за клик (×2 или ×3 на 20–60 секунд). Таймер бонуса виден в HUD под кошельком.</li>
              <li><b>Перерождайтесь в разделе «Вечность».</b> После 1M золота за забег можно получить звёзды, обменять их на вечные улучшения (их 16: крит, клик, старт, скидки, события, оффлайн, Древо, наследие) и начать заново с бонусом +20% за каждое перерождение.</li>
              <li id="helpOffline"><b>Оффлайн-награда.</b> Пока игра закрыта, дракон копит <b>50%</b> вашего дохода в секунду, но не дольше <b>8 часов</b>. Формула: доход/с × доля × время (не больше лимита). Окно «С возвращением!» показывает расчёт по шагам. «Сытое брюхо» даёт +10% и +2 ч за уровень, «Глубокий сон» — ещё +2 ч, а узлы «Казна» добавляют к доле и лимиту. Прогресс сохраняется в браузере автоматически.</li>
            </ol>
            <p class="help-foot">Все звуки синтезируются в браузере. Игра работает без интернета после загрузки.</p>
          </div>
          <footer class="modal-actions">
            <button class="px-btn gold" type="button" data-close>ПОНЯТНО</button>
          </footer>
        </div>
      </div>
    `;
  }

  /* ───────────────────────────── events ───────────────────────────────── */

  private bindEvents(): void {
    this.engine.onEvent((event) => this.handleEvent(event));
    this.engine.onEvent((event: GameEvent) => {
      if (event.type === 'shower-end') this.handleShowerEnd(event);
      else if (event.type === 'income-buff-end') this.handleIncomeBuffEnd();
    });
    this.engine.onChange(() => this.scheduleRefresh());

    this.soundBtn.addEventListener('click', () => {
      const next = !this.engine.state.sound;
      this.engine.setSound(next);
      this.audio.setEnabled(next);
      this.refresh();
    });
    this.must<HTMLButtonElement>('helpBtn').addEventListener('click', () => this.openModal('helpModal', this.must<HTMLButtonElement>('helpBtn')));
    this.must<HTMLButtonElement>('treeBtn').addEventListener('click', () => this.openTree());

    this.app.querySelectorAll<HTMLButtonElement>('.tab').forEach((tab) => {
      tab.addEventListener('click', () => this.setTab(tab.dataset.tab as TabId));
    });

    this.panelBody.addEventListener('scroll', () => {
      this.scrollPos[this.tab] = this.panelBody.scrollTop;
    });

    // all [data-action] buttons (panel, tutorial, modals)
    document.addEventListener('click', (event) => this.onDocumentClick(event));

    // tree-specific hover + click
    this.treeCanvas.addEventListener('mouseover', (event) => {
      const btn = (event.target as HTMLElement).closest<HTMLElement>('.tree-node');
      if (btn?.dataset.node) {
        this.treeHintNode = btn.dataset.node;
        this.treeHintMessage = null;
        this.updateTreeHint();
      }
    });
    this.treeCanvas.addEventListener('mouseleave', () => {
      this.treeHintNode = null;
      this.treeHintMessage = null;
      this.resetTreeHint();
    });
    this.treeCanvas.addEventListener('focusin', (event) => {
      const btn = (event.target as HTMLElement).closest<HTMLElement>('.tree-node');
      if (btn?.dataset.node) {
        this.treeHintNode = btn.dataset.node;
        this.treeHintMessage = null;
        this.updateTreeHint();
      }
    });
    this.treeCanvas.addEventListener('focusout', (event) => {
      const next = event.relatedTarget as Node | null;
      if (!next || !this.treeCanvas.contains(next)) {
        this.treeHintNode = null;
        this.treeHintMessage = null;
        this.resetTreeHint();
      }
    });
    this.treeCanvas.addEventListener('click', (event) => this.onTreeClick(event));
    this.treeScroll.addEventListener('scroll', () => {
      this.treeScrollLeft = this.treeScroll.scrollLeft;
      this.treeScrollTop = this.treeScroll.scrollTop;
    });

    window.addEventListener('keydown', (event) => this.onKeyDown(event));
    window.addEventListener('pagehide', () => this.engine.saveNow(true));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.engine.saveNow(true);
    });
  }

  private onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    const closer = target.closest<HTMLElement>('[data-close]');
    if (closer) {
      if (this.activeModal && this.activeModal !== 'offlineModal') this.closeModal();
      return;
    }
    const actionEl = target.closest<HTMLElement>('[data-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.action;
    if (action === 'help-open' || action === 'help-offline') {
      this.openModal('helpModal');
      if (action === 'help-offline' || this.engine.offlineOffer) {
        window.setTimeout(() => {
          document.getElementById('helpOffline')?.scrollIntoView({ block: 'center' });
        }, 40);
      }
      return;
    }
    if (action === 'buy') {
      const id = actionEl.dataset.id as BuildingId;
      const res = this.engine.buyBuilding(id, this.qty);
      if (res.ok) {
        this.audio.purchase();
      } else {
        this.audio.error();
        this.showToast({ title: res.reason ?? 'Не получилось купить.', tone: 'bad', duration: 2200 });
      }
      return;
    }
    if (action === 'qty') {
      const mode = actionEl.dataset.qty as QuantityMode;
      if (mode && mode !== this.qty) {
        this.qty = mode;
        this.refresh();
      }
      return;
    }
    if (action === 'open-tree') {
      this.openTree();
      return;
    }
    if (action === 'eternal') {
      const id = actionEl.dataset.id as Parameters<GameEngine['buyEternal']>[0];
      const res = this.engine.buyEternal(id);
      if (res.ok) this.audio.eternal();
      else {
        this.audio.error();
        this.showToast({ title: res.reason ?? 'Не получилось.', tone: 'bad', duration: 2200 });
      }
      return;
    }
    if (action === 'prestige-open') {
      this.openPrestigeConfirm();
      return;
    }
    if (action === 'prestige-confirm') {
      const res = this.engine.prestige();
      if (res.ok) {
        this.closeModal();
        this.scrollPos.eternal = 0;
        this.panelBody.scrollTop = 0;
      } else {
        this.audio.error();
        this.showToast({ title: res.reason ?? 'Перерождение недоступно.', tone: 'bad' });
      }
      return;
    }
    if (action === 'reset-open') {
      this.openModal('resetModal');
      return;
    }
    if (action === 'reset-confirm') {
      this.engine.resetGame();
      this.audio.setEnabled(this.engine.state.sound);
      this.closeModal();
      this.tab = 'shop';
      this.qty = '1';
      this.scrollPos = { shop: 0, eternal: 0, rewards: 0 };
      this.builtKey = '';
      this.panelBody.scrollTop = 0;
      this.lastPortraitStage = -1;
      this.lastTutorialKey = '';
      this.audio.purchase();
      this.showToast({ title: 'Новая игра!', sub: 'Дракон снова в яйце. Начнём сначала.', icon: 'root', tone: 'info' });
      this.refresh(true);
      return;
    }
    if (action === 'tut-done') {
      this.engine.completeTutorial();
      this.audio.node();
      this.lastTutorialKey = '';
      this.refresh();
      return;
    }
    if (action === 'offline-claim') {
      const res = this.engine.claimOffline();
      if (res.ok) {
        this.hideModal('offlineModal');
        this.lastFocus = null;
        this.audio.purchase();
        this.scene.offlineBurst();
        this.refresh();
      }
      return;
    }
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      if (this.activeModal && this.activeModal !== 'offlineModal') {
        event.preventDefault();
        this.closeModal();
      }
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const active = document.activeElement;
    const onControl = active instanceof HTMLElement && active.closest('button, a, input, select, textarea, [role="tab"]') !== null;
    if (event.code === 'Space') {
      if (!this.activeModal && !onControl && !this.engine.offlineOffer) {
        event.preventDefault();
        this.scene.clickFromKeyboard();
      }
      return;
    }
    if (event.key === 't' || event.key === 'T' || event.key === 'е' || event.key === 'Е') {
      if (!this.activeModal && !onControl) {
        event.preventDefault();
        this.openTree();
      }
    }
  }

  private handleEvent(event: GameEvent): void {
    if (event.type === 'auto-click') {
      this.scene.autoClickFeedback(event.crit, event.critTier);
      return;
    }
    if (event.type === 'evolution') {
      this.showEvolution(event.to);
      this.scene.celebrate(event.to);
      if (event.to === CLASSIC_LAST_STAGE) {
        // First run has reached the last classic stage: explain the long road ahead.
        window.setTimeout(() => {
          this.showToast({
            title: 'Дальше — стадии 7–11',
            sub: 'Они есть и в первом забеге, но очень дороги. Перерождение в «Вечности» даст наследие и звёзды — новые стадии придут быстрее.',
            icon: 'star',
            tone: 'star',
            duration: 7000,
          });
        }, 3400);
      } else if (event.to > CLASSIC_LAST_STAGE) {
        this.showToast({
          title: `Новая эпоха: ${STAGES[event.to]?.name ?? 'дракон'}`,
          sub: 'Дракон за пределами классических стадий. Каждая ступень даёт +15% к золоту.',
          icon: 'star',
          tone: 'star',
          duration: 4400,
        });
      }
      this.scheduleRefresh();
      return;
    }
    if (event.type === 'achievement') {
      const def = ACHIEVEMENTS.find((a) => a.id === event.id);
      if (def) {
        this.audio.achievement();
        this.showToast({
          title: `Награда: «${def.name}»`,
          sub: `Открыто! Теперь весь доход больше на ${Math.round(3)}%.`,
          icon: def.icon,
          tone: 'good',
          duration: 3800,
        });
      }
      return;
    }
    if (event.type === 'prestige') {
      const d = this.engine.derived;
      const legacy = 1 + d.legacyBonusPerPrestige * this.engine.state.prestigeCount;
      this.scene.prestigeBurst();
      this.audio.prestige();
      this.showToast({
        title: `Новая жизнь! +${event.stars} ${starWord(event.stars)}`,
        sub: `Наследие теперь ×${formatNumber(legacy)}. Звёзды ждут в разделе «Вечность».`,
        icon: 'star',
        tone: 'star',
        duration: 4600,
      });
      this.scheduleRefresh();
      return;
    }
    if (event.type === 'event-buff-end') {
      this.showToast({
        title: 'Бонус к клику закончился',
        sub: 'Следующее событие уже в пути — не зевайте.',
        tone: 'info',
        duration: 2400,
      });
      return;
    }
    if (event.type === 'notice') {
      this.showToast({ title: event.text, tone: event.tone === 'bad' ? 'bad' : 'info', duration: 2400 });
    }
  }

  private handleEventSpawn = (def: EventDef): void => {
    this.audio.eventSpawn();
    this.showToast({
      title: `${def.name}!`,
      sub: `${def.hint} — успейте кликнуть по событию на сцене.`,
      icon: EVENT_ICON[def.id] ?? 'star',
      tone: def.effect === 'shower' || def.effect === 'income' ? 'star' : def.effect === 'buff' ? 'star' : 'good',
      duration: 3400,
    });
  };

  private handleShowerEnd = (ev: { caught: number; total: number; perfect: boolean; buffMult?: number; buffSeconds?: number }): void => {
    if (ev.perfect) {
      this.audio.showerPerfect();
      this.scene.celebrate(this.engine.derived.stageIndex);
      this.showToast({
        title: 'Всё поймано!',
        sub: `Метеоров не осталось: ×${ev.buffMult} к клику на ${Math.round(ev.buffSeconds ?? 20)} с.`,
        icon: 'flame',
        tone: 'star',
        duration: 4200,
      });
    } else {
      this.showToast({
        title: 'Дождь кончился',
        sub: `Поймано ${ev.caught} из ${ev.total}. Не касалась не одна гряда.`,
        icon: 'flame',
        tone: 'info',
        duration: 3200,
      });
    }
    this.refresh();
  };

  private handleIncomeBuffEnd = (): void => {
    this.showToast({
      title: 'Золотая жила закрылась',
      sub: 'Доход снова по обычному курсу — ждите следующую жилу.',
      icon: 'crown',
      tone: 'info',
      duration: 2400,
    });
  };

  private handleEventCatch = (res: CatchResult): void => {
    if (res.by === 'companion') this.audio.companionCatch();
    if (res.incomeBuff === true) this.audio.vein();
    const def = EVENT_BY_ID[res.kind]?.name ?? 'Событие';
    const isBuff = res.gold === undefined;
    this.audio.eventCatch(isBuff);
    if (isBuff) {
      this.showToast({
        title: `${def}: ×${res.buffMult} к золоту за клик!`,
        sub: `Бонус действует ${formatDuration(res.buffSeconds ?? 30)} — жмите на дракона!`,
        icon: 'bolt',
        tone: 'star',
        duration: 3400,
      });
    } else {
      this.showToast({
        title: `${def}: +${formatNumber(res.gold ?? 0)} золота`,
        sub: 'Монеты уже в казне.',
        icon: 'coin',
        tone: 'good',
        duration: 2800,
      });
    }
  };

  /* ───────────────────────────── toasts & effects ─────────────────────── */

  private showToast(o: ToastOptions): void {
    while (this.toastsEl.children.length >= 4) this.toastsEl.firstElementChild?.remove();
    const tone = o.tone ?? 'info';
    const el = document.createElement('div');
    el.className = `toast toast-${tone}`;
    el.innerHTML = `
      ${o.icon ? `<span class="toast-icon"><canvas class="icon-canvas" data-icon="${o.icon}" aria-hidden="true"></canvas></span>` : ''}
      <span class="toast-text">
        <span class="toast-title">${o.title}</span>
        ${o.sub ? `<span class="toast-sub">${o.sub}</span>` : ''}
      </span>`;
    this.toastsEl.appendChild(el);
    this.paintIcons(el);
    const ms = o.duration ?? 3000;
    window.setTimeout(() => {
      el.classList.add('toast-out');
      window.setTimeout(() => el.remove(), 280);
    }, ms);
  }

  private showEvolution(stage: number): void {
    const def = STAGES[stage];
    if (!def) return;
    const spr = getDragonCanvas(stage);
    this.evoPortrait.width = spr.width;
    this.evoPortrait.height = spr.height;
    const ctx = this.evoPortrait.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, spr.width, spr.height);
      ctx.drawImage(spr, 0, 0);
    }
    this.evoName.textContent = `${def.name} · ${def.epithet}`;
    this.evoLore.textContent = def.lore;
    window.clearTimeout(this.evoTimer);
    this.evolutionEl.hidden = false;
    this.evolutionEl.style.animation = 'none';
    void this.evolutionEl.offsetWidth;
    this.evolutionEl.style.animation = '';
    this.evoTimer = window.setTimeout(() => {
      this.evolutionEl.hidden = true;
    }, 3200);
  }

  private handleCrit = (): void => {
    this.critFlash.classList.remove('go');
    void this.critFlash.offsetWidth;
    this.critFlash.classList.add('go');
  };

  /* ───────────────────────────── modals ───────────────────────────────── */

  private openModal(id: string, focusTarget?: HTMLElement | null): void {
    if (this.activeModal === 'offlineModal') {
      // The offline reward cannot be skipped, but the help screen may be shown
      // on top of it (the "Подробнее в справке" link inside the offline card).
      if (id !== 'helpModal') return;
      this.helpOverOffline = true;
    }
    const el = document.getElementById(id);
    if (!el) return;
    this.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    el.hidden = false;
    this.activeModal = id;
    this.app.classList.add('has-modal');
    window.setTimeout(() => {
      const target = focusTarget ?? el.querySelector<HTMLElement>('button:not([disabled])');
      target?.focus({ preventScroll: true });
    }, 0);
  }

  private hideModal(id: string): void {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
    if (this.activeModal === id) {
      this.activeModal = null;
      this.app.classList.remove('has-modal');
    }
  }

  private closeModal(): void {
    if (!this.activeModal || this.activeModal === 'offlineModal') return;
    const id = this.activeModal;
    if (this.helpOverOffline && id === 'helpModal') {
      // Closing the help opened from the offline window returns to that window.
      this.helpOverOffline = false;
      this.hideModal('helpModal');
      this.activeModal = 'offlineModal';
      this.app.classList.add('has-modal');
      return;
    }
    this.hideModal(id);
    const focus = this.lastFocus;
    this.lastFocus = null;
    if (focus && document.contains(focus)) focus.focus({ preventScroll: true });
  }

  private openTree(): void {
    if (this.activeModal === 'offlineModal') return;
    this.treeHintNode = null;
    this.treeHintMessage = null;
    this.treeKey = '';
    this.openModal('treeModal', this.app.querySelector<HTMLElement>('#treeModal .modal-x'));
    this.treeScrollLeft = 0;
    this.treeScrollTop = 0;
    this.renderTree(true);
    this.resetTreeHint();
  }

  private openOffline(): void {
    const offer = this.engine.offlineOffer;
    if (!offer) return;
    const d = this.engine.derived;
    this.offlineTimeEl.textContent = formatDuration(offer.rawSeconds);
    this.offlineGoldEl.textContent = `+${formatNumber(offer.gold)}`;
    let meta = `Вас не было ${formatDuration(offer.rawSeconds)}; засчитано ${formatDuration(offer.countedSeconds)}.`;
    if (offer.capped) {
      meta += ` Сработал лимит ${offer.capHours} ч: время сверх него не считается.`;
    } else if (offer.gold <= 0) {
      meta += ' Построек пока нет — доход в секунду равен нулю, поэтому и копить нечего.';
    }
    this.offlineMetaEl.textContent = meta;
    this.must('offlineFormula').textContent = `${formatRate(offer.income)} × ${formatPercent(offer.rate, 0)} × ${formatDuration(offer.countedSeconds)} = +${formatNumber(offer.gold)}`;
    this.must('offlineRuleRate').textContent = formatPercent(offer.rate, 0);
    this.must('offlineRuleCap').textContent = `${offer.capHours} ч`;
    void d;
    const el = this.must('offlineModal');
    this.lastFocus = null;
    el.hidden = false;
    this.activeModal = 'offlineModal';
    this.app.classList.add('has-modal');
    window.setTimeout(() => {
      this.app.querySelector<HTMLElement>('#offlineModal [data-action="offline-claim"]')?.focus({ preventScroll: true });
    }, 0);
  }

  private openPrestigeConfirm(): void {
    const d = this.engine.derived;
    if (!d.canPrestige) return;
    this.prestigeStarsEl.textContent = `+${d.starsOnPrestige} ${starWord(d.starsOnPrestige)}`;
    this.prestigeLegacyNowEl.textContent = `×${formatNumber(d.legacyMult)}`;
    this.prestigeLegacyNextEl.textContent = `×${formatNumber(d.legacyMultNext)}`;
    this.must('prestigeKeepLegacy').textContent = `+${Math.round(d.legacyBonusPerPrestige * 100)}%`;
    this.openModal('prestigeModal', this.app.querySelector<HTMLElement>('#prestigeModal [data-action="prestige-confirm"]'));
  }

  /* ───────────────────────────── refresh cycle ────────────────────────── */

  private refresh(force = false): void {
    if (!this.started) return;
    if (force) {
      this.builtKey = '';
      this.lastPortraitStage = -1;
      this.lastTutorialKey = '';
      this.treeKey = '';
    }
    const s = this.engine.state;
    const d = this.engine.derived;
    const stage = STAGES[d.stageIndex];
    const next = this.engine.getNextStage();

    this.goldEl.textContent = formatNumber(Math.floor(s.gold));
    this.incomeEl.textContent = d.incomePerSec > 0 ? `+${formatRate(d.incomePerSec)}` : '0/с';

    // temporary click buff pill
    const buffOn = this.engine.buffRemaining > 0 && this.engine.buffMult > 1;
    if (buffOn !== this.buffVisible) {
      this.buffVisible = buffOn;
      this.buffPill.hidden = !buffOn;
    }
    if (buffOn) {
      this.buffText.textContent = `×${this.engine.buffMult} КЛИК`;
      this.buffBar.style.width = `${clamp((this.engine.buffRemaining / Math.max(0.01, this.engine.buffTotal)) * 100, 0, 100).toFixed(1)}%`;
      this.buffTime.textContent = `${Math.ceil(this.engine.buffRemaining)} с`;
      this.buffPill.classList.toggle('is-low', this.engine.buffRemaining <= 5);
    }

    // sound button
    this.soundIco.innerHTML = s.sound ? SVG_SOUND_ON : SVG_SOUND_OFF;
    this.soundLabel.textContent = s.sound ? 'ЗВУК ВКЛ' : 'ЗВУК ВЫКЛ';
    this.soundBtn.setAttribute('aria-pressed', String(s.sound));
    this.soundBtn.classList.toggle('is-off', !s.sound);

    // quick stats
    this.qIncome.textContent = formatRate(d.incomePerSec);
    this.qClick.textContent = formatNumber(d.clickGold);
    this.qCrit.textContent = `${formatPercent(d.critChance, 0)} ×${d.critMult}`;
    this.qBuild.textContent = String(d.buildingsTotal);

    // stage strip
    this.stageEyebrow.textContent = `СТАДИЯ ${d.stageIndex + 1} ИЗ ${STAGES.length} · ${stage.sceneName.toUpperCase()}`;
    this.stageEyebrow.title = stage.sceneName;
    this.stageNameEl.textContent = stage.name;
    this.stageEpithetEl.textContent = stage.epithet;
    if (next) {
      const span = Math.max(1, next.threshold - stage.threshold);
      const progress = clamp((s.totalRunGold - stage.threshold) / span, 0, 1);
      this.stageBar.style.width = `${(progress * 100).toFixed(1)}%`;
      this.stageNext.textContent = `До стадии «${next.name}»: ${formatNumber(Math.max(0, next.threshold - s.totalRunGold))} золота`;
    } else {
      this.stageBar.style.width = '100%';
      this.stageNext.textContent = 'Максимальная стадия. Дракон доволен!';
    }
    if (this.lastPortraitStage !== d.stageIndex) {
      this.lastPortraitStage = d.stageIndex;
      this.drawPortrait(d.stageIndex);
    }

    // saving status
    let saveText: string;
    if (!this.engine.lastSaveOk) saveText = 'Не удалось сохранить';
    else if (this.engine.lastSavedAt > 0) saveText = `Сохранено в ${formatClock(this.engine.lastSavedAt)}`;
    else saveText = 'Автосохранение включено';
    if (saveText !== this.lastSaveText || this.engine.lastSaveOk !== this.lastSaveOk) {
      this.lastSaveText = saveText;
      this.lastSaveOk = this.engine.lastSaveOk;
      this.saveStateEl.textContent = saveText;
      this.must('saveDot').classList.toggle('err', !this.engine.lastSaveOk);
    }

    this.updateTutorial();
    this.renderTab();
    this.updatePanelDynamic();

    if (this.activeModal === 'treeModal') {
      this.renderTree();
    }
  }

  private drawPortrait(stage: number): void {
    const spr = getDragonCanvas(stage);
    this.portraitCanvas.width = spr.width;
    this.portraitCanvas.height = spr.height;
    const ctx = this.portraitCanvas.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, spr.width, spr.height);
      ctx.drawImage(spr, 0, 0);
    }
    this.portraitWrap.style.background = PORTRAIT_BG[stage] ?? PORTRAIT_BG[0];
  }

  /* ───────────────────────────── tutorial ─────────────────────────────── */

  private updateTutorial(): void {
    const s = this.engine.state;
    const step = this.engine.tutorialStep();
    const treeNode = TREE_NODE_BY_ID['horde_1'];
    const treeCost = treeNode ? this.engine.getNodeCost(treeNode) : 10;
    const nestCost = Math.ceil(BUILDING_BY_ID.nest.baseCost * this.engine.derived.costFactor);
    const canTree = s.gold >= treeCost;
    const canNest = s.gold >= nestCost;
    const key = `${step}|${step === 1 && canTree ? 1 : 0}|${step === 2 && canNest ? 1 : 0}`;
    const el = this.tutorialEl;
    if (key !== this.lastTutorialKey) {
      this.lastTutorialKey = key;
      if (step < 0) {
        el.hidden = true;
        el.innerHTML = '';
      } else {
        el.hidden = false;
        if (step === 0) {
          el.innerHTML = `<span class="tut-badge">1</span><span class="tut-text"><b>Тык!</b> Нажми на дракона — он стряхнёт золотые чешуйки. Жать можно сколько угодно: дракон потерпит.</span>`;
        } else if (step === 1) {
          el.innerHTML = `<span class="tut-badge">2</span><span class="tut-text">${
            canTree
              ? `<b>${formatNumber(treeCost)} золота уже есть!</b> Открой «ДРЕВО» и купи узел «Тёплый уголок» — он откроет постройку в Лавке.`
              : `Открой <b>«ДРЕВО»</b> и купи узел <b>«Тёплый уголок»</b> — он откроет «Тёплое гнездо» в Лавке.`
          } <span class="tut-progress">Золото: <b data-tut-gold>0</b> / ${treeCost}</span></span>`;
        } else if (step === 2) {
          el.innerHTML = `<span class="tut-badge">3</span><span class="tut-text">${
            canNest
              ? `<b>Гнездо открыто!</b> Купи «Тёплое гнездо» в Лавке — оно само начнёт добывать золото.`
              : `Гнездо открыто! Накопи ${formatNumber(nestCost)} золота и купи <b>«Тёплое гнездо»</b> в Лавке — оно само приносит доход.`
          } <span class="tut-progress">Золото: <b data-tut-gold>0</b> / ${nestCost}</span></span>`;
        } else {
          el.innerHTML = `<span class="tut-badge">✓</span><span class="tut-text"><b>Ты в деле!</b> Дракон растёт от общего заработка, а перерождение в разделе «Вечность» даёт звёзды на вечные улучшения. <button class="link-btn tut-link" type="button" data-action="help-open">Как работает оффлайн-награда?</button><button class="px-btn gold tut-btn" type="button" data-action="tut-done">ПОНЯТНО</button></span>`;
        }
      }
    }
    const goldSpan = el.querySelector<HTMLElement>('[data-tut-gold]');
    if (goldSpan) {
      const target = step === 1 ? treeCost : nestCost;
      goldSpan.textContent = formatNumber(Math.floor(Math.min(s.gold, target)));
    }

    // highlights
    this.app.querySelectorAll<HTMLElement>('.js-open-tree').forEach((btn) => btn.classList.toggle('tutorial-glow', step === 1));
    this.must('tabShop').classList.toggle('tutorial-glow', step === 2 && this.tab !== 'shop');
    this.panelBody.querySelectorAll<HTMLElement>('.bldg-card[data-bldg="nest"]').forEach((card) => card.classList.toggle('tutorial-glow', step === 2));
  }

  /* ───────────────────────────── tabs & panel ─────────────────────────── */

  private setTab(tab: TabId): void {
    if (!TAB_IDS.includes(tab) || tab === this.tab) return;
    this.scrollPos[this.tab] = this.panelBody.scrollTop;
    this.tab = tab;
    this.builtKey = '';
    this.lastTutorialKey = '';
    this.updateTabs();
    this.panelBody.scrollTop = this.scrollPos[tab] ?? 0;
    this.refresh();
  }

  private updateTabs(): void {
    for (const id of TAB_IDS) {
      const btn = this.must<HTMLButtonElement>(`tab${id.charAt(0).toUpperCase()}${id.slice(1)}`);
      btn.setAttribute('aria-selected', String(id === this.tab));
      btn.tabIndex = id === this.tab ? 0 : -1;
    }
    this.panelBody.setAttribute('aria-labelledby', `tab${this.tab.charAt(0).toUpperCase()}${this.tab.slice(1)}`);
  }

  private renderTab(): void {
    const key = `${this.tab}|${this.engine.structRev}|${this.qty}`;
    if (key === this.builtKey) return;
    this.builtKey = key;
    this.updateTabs();
    const scroll = this.scrollPos[this.tab] ?? 0;
    if (this.tab === 'shop') this.panelBody.innerHTML = this.shopHtml();
    else if (this.tab === 'eternal') this.panelBody.innerHTML = this.eternalHtml();
    else this.panelBody.innerHTML = this.rewardsHtml();
    this.panelBody.scrollTop = scroll;
    this.paintIcons(this.panelBody);
  }

  private updatePanelDynamic(): void {
    if (this.tab === 'shop') this.updateShopDynamic();
    else if (this.tab === 'eternal') this.updateEternalDynamic();
    else this.updateRewardsDynamic();
  }

  /* ── shop ───────────────────────────────────────────────────────────── */

  private shopHtml(): string {
    const d = this.engine.derived;
    const cards = BUILDINGS.map((b) => {
      const owned = this.engine.state.buildings[b.id];
      const unlocked = d.unlocked[b.id];
      if (!unlocked) {
        const node = b.unlock ? TREE_NODE_BY_ID[b.unlock] : null;
        return `
          <article class="bldg-card locked" data-bldg="${b.id}">
            <div class="bldg-art"><canvas class="icon-canvas" data-icon="building:${b.id}" aria-hidden="true"></canvas></div>
            <div class="bldg-main">
              <div class="bldg-name">${b.name}</div>
              <div class="bldg-desc">${b.desc}</div>
              <div class="bldg-locked">Открывается в Древе: «${node?.name ?? '—'}»${node ? ` · ${formatNumber(this.engine.getNodeCost(node))} золота` : ''}</div>
            </div>
            <div class="bldg-side"><button class="px-btn tiny" type="button" data-action="open-tree">К ДРЕВУ</button></div>
          </article>`;
      }
      const q = this.engine.getQuote(b.id, this.qty);
      const canBuy = q.n > 0 && this.engine.state.gold + 1e-6 >= q.cost;
      const each = d.unitIncome[b.id];
      const incomeLine =
        owned > 0
          ? `${formatRate(each)} за шт. · всего ${formatRate(owned * each)}`
          : `${formatRate(each)} за шт. · пока не построено`;
      return `
        <article class="bldg-card ${canBuy ? 'can-buy' : ''} ${owned === 0 ? 'is-empty' : ''}" data-bldg="${b.id}">
          <div class="bldg-art">
            <canvas class="icon-canvas" data-icon="building:${b.id}" aria-hidden="true"></canvas>
            ${owned > 0 ? `<span class="bldg-owned">×${formatNumber(owned)}</span>` : ''}
          </div>
          <div class="bldg-main">
            <div class="bldg-name">${b.name}</div>
            <div class="bldg-desc">${b.desc}</div>
            <div class="bldg-income">${incomeLine}</div>
          </div>
          <div class="bldg-side">
            <button class="buy-btn" type="button" data-action="buy" data-id="${b.id}" aria-label="Купить «${b.name}»">
              <span class="buy-cost">${formatNumber(q.cost)}</span>
              <span class="buy-meta">${q.n > 0 ? `+${q.n} шт.` : 'нет золота'}</span>
            </button>
          </div>
        </article>`;
    }).join('');

    return `
      <div class="shop-toolbar">
        <span class="toolbar-label">ПОКУПАТЬ:</span>
        <div class="qty-group" role="group" aria-label="Количество построек за покупку">
          ${QTY_MODES.map(
            (m) =>
              `<button class="qty-btn ${this.qty === m.id ? 'is-active' : ''}" type="button" data-action="qty" data-qty="${m.id}" aria-pressed="${this.qty === m.id}">${m.label}</button>`,
          ).join('')}
        </div>
        <span class="toolbar-note">Доход: <b>${formatRate(d.incomePerSec)}</b></span>
      </div>
      <div class="bldg-list">${cards}</div>
      <div class="hint-box">Не хватает построек? Загляните в <b>Древо дракона</b>: ветка «Стая» открывает новых помощников, «Коготь» усиливает клики, «Казна» умножает доход.</div>
    `;
  }

  private updateShopDynamic(): void {
    const s = this.engine.state;
    const d = this.engine.derived;
    this.panelBody.querySelectorAll<HTMLElement>('.bldg-card[data-bldg]').forEach((card) => {
      const id = card.dataset.bldg as BuildingId;
      if (!d.unlocked[id]) return;
      const q = this.engine.getQuote(id, this.qty);
      const canBuy = q.n > 0 && s.gold + 1e-6 >= q.cost;
      card.classList.toggle('can-buy', canBuy);
      const btn = card.querySelector<HTMLButtonElement>('.buy-btn');
      if (!btn) return;
      btn.disabled = !canBuy;
      const costEl = btn.querySelector<HTMLElement>('.buy-cost');
      const metaEl = btn.querySelector<HTMLElement>('.buy-meta');
      if (costEl) costEl.textContent = formatNumber(q.cost);
      if (metaEl) metaEl.textContent = q.n > 0 ? `+${q.n} шт.` : 'нет золота';
      btn.title = q.n > 0 ? `Купить ${q.n} шт. за ${formatNumber(q.cost)} золота` : 'Не хватает золота';
    });
  }

  /* ── eternity ───────────────────────────────────────────────────────── */

  private eternalHtml(): string {
    const s = this.engine.state;
    const d = this.engine.derived;
    const can = d.canPrestige;
    const progress = clamp(s.totalRunGold / PRESTIGE_MIN_RUN_GOLD, 0, 1);
    const legacy = 1 + d.legacyBonusPerPrestige * s.prestigeCount;

    const list = ETERNALS.map((e) => {
      const lvl = s.eternal[e.id];
      const maxed = lvl >= e.maxLevel;
      const cost = this.engine.getEternalCost(e, lvl);
      const afford = !maxed && s.stars >= cost;
      const pips = Array.from({ length: e.maxLevel }, (_, i) => `<i class="${i < lvl ? 'on' : ''}"></i>`).join('');
      return `
        <article class="eternal-card ${maxed ? 'is-maxed' : ''}">
          <div class="eternal-icon"><canvas class="icon-canvas" data-icon="${e.icon}" aria-hidden="true"></canvas></div>
          <div class="eternal-main">
            <div class="eternal-name">${e.name}<span class="eternal-lvl">${lvl}/${e.maxLevel}</span></div>
            <div class="eternal-desc">${e.desc}</div>
            <div class="pips" aria-hidden="true">${pips}</div>
          </div>
          <button class="star-btn ${afford ? 'is-ready' : ''}" type="button" data-action="eternal" data-id="${e.id}" ${maxed || !afford ? 'disabled' : ''} aria-label="Купить «${e.name}»">
            ${maxed ? 'МАКС' : `<span class="star-ico">★</span> ${cost}`}
          </button>
        </article>`;
    }).join('');

    const companionLevel = this.engine.derived.companionLevel;
    const companionDef = ETERNALS.find((e) => e.id === 'companion')!;
    const companionCost = this.engine.getEternalCost(companionDef, companionLevel);
    const companionAfford = companionLevel < companionDef.maxLevel && s.stars >= companionCost;
    const companionCard = `
      <article class="eternal-card ${companionLevel === companionDef.maxLevel ? 'is-maxed' : ''}">
        <div class="eternal-icon"><canvas class="icon-canvas" data-icon="${companionDef.icon}" aria-hidden="true"></canvas></div>
        <div class="eternal-main">
          <div class="eternal-name">${companionDef.name}<span class="eternal-lvl">${companionLevel}/${companionDef.maxLevel}</span></div>
          <div class="eternal-desc">${companionDef.desc}</div>
          <div class="pips" aria-hidden="true">${Array.from({ length: companionDef.maxLevel }, (_, i) => `<i class="${i < companionLevel ? 'on' : ''}"></i>`).join('')}</div>
        </div>
        <button class="star-btn ${companionAfford ? 'is-ready' : ''}" type="button" data-action="eternal" data-id="companion" ${!companionAfford ? 'disabled' : ''} aria-label="Купить «${companionDef.name}»">
          ${companionLevel >= companionDef.maxLevel ? 'МАКС' : `<span class="star-ico">★</span> ${companionCost}`}
        </button>
      </article>`;

    return `
      <section class="prestige-card">
        <div class="prestige-top">
          <div class="star-wallet"><span class="star-ico">★</span><b id="starCount">${s.stars}</b><span>звёзд</span></div>
          <div class="eternal-legacy">Наследие: <b>×${formatNumber(legacy)}</b></div>
        </div>
        <h2 class="section-title">Перерождение</h2>
        <p class="prestige-desc">Отпустите дракона в новую жизнь. Он забудет золото, постройки и Древо, но вернётся сильнее: <b>+${Math.round(d.legacyBonusPerPrestige * 100)}% ко всему золоту</b> за каждое перерождение и звёзды на вечные улучшения. С наследием стадии 7–11 приходят быстрее, чем в первом забеге.</p>
        <div class="prestige-reward"><span>Награда за этот забег</span><b id="prestigePreview">${can ? `+${d.starsOnPrestige} ${starWord(d.starsOnPrestige)}` : 'пока нет'}</b></div>
        <div class="bar prestige-bar" aria-hidden="true"><div class="bar-fill" id="prestigeBar" style="width:${(progress * 100).toFixed(1)}%"></div></div>
        <div class="prestige-progress" id="prestigeProgress"></div>
        <button class="px-btn gold wide" type="button" id="prestigeBtn" data-action="prestige-open" disabled>ПЕРЕРОДИТЬСЯ</button>
        <div class="formula-note">Звёзды = 10 × ∛(золото за забег / 1M) × бонус «Звёздного магнита». Минимум 1M золота за забег.</div>
      </section>
      <div class="section-head"><h3 class="section-title">Вечные улучшения</h3><span class="section-sub">остаются навсегда</span></div>
      <div class="hint-box">Дракон-компаньон: летает рядом с драконом, ловит события за вас (1-й уровень — 8% шанс, до 80% на 10-м) и даёт +5% ко всему золоту за уровень. Покупается за звёзды, как все вечные улучшения.</div>
      <div class="eternal-list">${companionCard}${list}</div>
      <div class="hint-box">Звёзды и вечные улучшения не сбрасываются при перерождении и не зависят от сохранения золота. Каждое перерождение усиливает наследие на +${Math.round(d.legacyBonusPerPrestige * 100)}% (улучшение «Звёздное наследие» добавляет ещё +5% за уровень). Дракон-компаньон даёт +5% ко всему золоту за уровень и сам ловит события.</div>
    `;
  }

  private updateEternalDynamic(): void {
    const s = this.engine.state;
    const d = this.engine.derived;
    const can = d.canPrestige;
    const starCount = this.panelBody.querySelector<HTMLElement>('#starCount');
    if (starCount) starCount.textContent = String(s.stars);
    const preview = this.panelBody.querySelector<HTMLElement>('#prestigePreview');
    if (preview) preview.textContent = can ? `+${d.starsOnPrestige} ${starWord(d.starsOnPrestige)}` : 'пока нет';
    const bar = this.panelBody.querySelector<HTMLElement>('#prestigeBar');
    if (bar) bar.style.width = `${(clamp(s.totalRunGold / PRESTIGE_MIN_RUN_GOLD, 0, 1) * 100).toFixed(1)}%`;
    const progressEl = this.panelBody.querySelector<HTMLElement>('#prestigeProgress');
    if (progressEl) {
      progressEl.textContent = can
        ? 'Можно перерождаться! Дракон уже морально готов.'
        : `Заработано ${formatNumber(s.totalRunGold)} из ${formatNumber(PRESTIGE_MIN_RUN_GOLD)} золота за забег`;
      progressEl.classList.toggle('is-ready', can);
    }
    const btn = this.panelBody.querySelector<HTMLButtonElement>('#prestigeBtn');
    if (btn) {
      btn.disabled = !can;
      btn.textContent = can ? `ПЕРЕРОДИТЬСЯ · +${d.starsOnPrestige}` : `НУЖНО ${formatNumber(PRESTIGE_MIN_RUN_GOLD)} ЗА ЗАБЕГ`;
    }
    this.panelBody.querySelectorAll<HTMLButtonElement>('[data-action="eternal"]').forEach((b) => {
      const id = b.dataset.id as (typeof ETERNALS)[number]['id'];
      if (id === 'companion') {
        const def = ETERNALS.find((e) => e.id === 'companion')!;
        const lvl = s.eternal.companion;
        const maxed = lvl >= def.maxLevel;
        const cost = this.engine.getEternalCost(def, lvl);
        const afford = !maxed && s.stars >= cost;
        b.disabled = maxed || !afford;
        b.classList.toggle('is-ready', afford);
        return;
      }
      const def = ETERNALS.find((e) => e.id === id);
      if (!def) return;
      const lvl = s.eternal[id];
      const maxed = lvl >= def.maxLevel;
      const cost = this.engine.getEternalCost(def, lvl);
      const afford = !maxed && s.stars >= cost;
      b.disabled = maxed || !afford;
      b.classList.toggle('is-ready', afford);
    });
  }

  /* ── rewards ────────────────────────────────────────────────────────── */

  private rewardsHtml(): string {
    const d = this.engine.derived;
    const card = (a: (typeof ACHIEVEMENTS)[number]): string => {
      const p = this.engine.getAchievementProgress(a);
      const isDone = p.done;
      const ratio = isDone ? 1 : clamp(p.current / a.target, 0, 1);
      return `
        <article class="ach-card ${isDone ? 'is-done' : ''}" data-ach="${a.id}" data-done="${isDone ? 1 : 0}">
          <div class="ach-icon"><canvas class="icon-canvas" data-icon="${a.icon}" aria-hidden="true"></canvas></div>
          <div class="ach-main">
            <div class="ach-name">${a.name}<span class="ach-mark">${isDone ? 'ПОЛУЧЕНО' : '+3%'}</span></div>
            <div class="ach-desc">${a.desc}</div>
            <div class="ach-progress-row">
              <div class="bar ach-bar" aria-hidden="true"><div class="bar-fill" data-ach-bar style="width:${(ratio * 100).toFixed(1)}%"></div></div>
              <span class="ach-count" data-ach-text>${isDone ? 'готово' : `${formatNumber(p.current)} / ${formatNumber(a.target)}`}</span>
            </div>
          </div>
        </article>`;
    };
    const groups = ACHIEVEMENT_GROUPS.map((group) => {
      const items = ACHIEVEMENTS.filter((a) => a.group === group);
      if (items.length === 0) return '';
      const done = items.filter((a) => this.engine.state.achievements[a.id]).length;
      return `
        <div class="section-head ach-group-head"><h3 class="section-title">${group}</h3><span class="section-sub">${done} / ${items.length}</span></div>
        <div class="ach-list">${items.map(card).join('')}</div>`;
    }).join('');

    const earnedBonus = Math.round((d.achievementMult - 1) * 100);
    return `
      <section class="rewards-summary">
        <div>
          <h2 class="section-title">Зал славы</h2>
          <div class="section-sub">Открыто <b>${d.achievementsUnlocked}</b> из ${ACHIEVEMENTS.length}. Каждая награда навсегда даёт <b>+3%</b> ко всему золоту.</div>
        </div>
        <div class="rewards-bonus">+${earnedBonus}%</div>
      </section>
      ${groups}
      <div class="section-head"><h3 class="section-title">Статистика</h3></div>
      <div class="stats-grid">
        <div class="stat"><span>Золото за забег</span><b data-stat="runGold">0</b></div>
        <div class="stat"><span>Всего заработано</span><b data-stat="allGold">0</b></div>
        <div class="stat"><span>Кликов за забег</span><b data-stat="runClicks">0</b></div>
        <div class="stat"><span>Кликов всего</span><b data-stat="totalClicks">0</b></div>
        <div class="stat"><span>Критических кликов</span><b data-stat="crits">0</b></div>
        <div class="stat"><span>Построек сейчас</span><b data-stat="buildings">0</b></div>
        <div class="stat"><span>Узлов Древа</span><b data-stat="nodes">0</b></div>
        <div class="stat"><span>Перерождений</span><b data-stat="prestiges">0</b></div>
        <div class="stat"><span>Звёзд получено всего</span><b data-stat="totalStars">0</b></div>
        <div class="stat"><span>Событий поймано</span><b data-stat="events">0</b></div>
        <div class="stat"><span>Оффлайн-наград получено</span><b data-stat="offlineClaims">0</b></div>
        <div class="stat"><span>Время в игре</span><b data-stat="playTime">0 сек</b></div>
      </div>
      <div class="hint-box">Сейчас награды дают <b>+${earnedBonus}%</b> ко всему золоту. Награды и их бонус сохраняются после перерождения; сброс прогресса стирает и их.</div>
    `;
  }

  private updateRewardsDynamic(): void {
    const s = this.engine.state;
    const d = this.engine.derived;
    for (const a of ACHIEVEMENTS) {
      const card = this.panelBody.querySelector<HTMLElement>(`.ach-card[data-ach="${a.id}"]`);
      if (!card || card.dataset.done === '1') continue;
      const p = this.engine.getAchievementProgress(a);
      const ratio = clamp(p.current / a.target, 0, 1);
      const bar = card.querySelector<HTMLElement>('[data-ach-bar]');
      const text = card.querySelector<HTMLElement>('[data-ach-text]');
      if (bar) bar.style.width = `${(ratio * 100).toFixed(1)}%`;
      if (text) text.textContent = `${formatNumber(p.current)} / ${formatNumber(a.target)}`;
    }
    const values: Record<string, string> = {
      runGold: formatNumber(s.totalRunGold),
      allGold: formatNumber(s.totalGoldAllTime),
      runClicks: formatNumber(s.runClicks),
      totalClicks: formatNumber(s.totalClicks),
      crits: formatNumber(s.crits),
      buildings: String(d.buildingsTotal),
      nodes: `${d.nodesOwned} / ${NON_ROOT_NODE_COUNT}`,
      prestiges: String(s.prestigeCount),
      totalStars: String(s.totalStars),
      events: String(s.eventsCaught),
      offlineClaims: String(s.offlineClaims),
      playTime: formatDuration(s.playSeconds),
    };
    this.panelBody.querySelectorAll<HTMLElement>('[data-stat]').forEach((el) => {
      const key = el.dataset.stat;
      if (key && values[key] !== undefined) el.textContent = values[key];
    });
  }

  /* ───────────────────────────── skill tree ───────────────────────────── */

  private nodePos(node: TreeNodeDef): { x: number; y: number } {
    if (node.branch === 'root') return { x: ROOT_X, y: ROOT_Y };
    const base = BRANCH_X[node.branch] ?? 8;
    const lane = Math.max(0, Math.min(TREE_LANES - 1, node.lane ?? 0));
    return { x: base + lane * LANE_STEP, y: ROW_Y0 + Math.max(0, node.tier) * ROW_STEP };
  }

  private nodeState(node: TreeNodeDef): 'owned' | 'available' | 'locked' {
    if (node.id === 'root') return 'owned';
    if (!this.engine.hasNode(node.id)) {
      if (node.requires.every((r) => this.engine.hasNode(r))) return 'available';
      return 'locked';
    }
    const rungs = node.rungs ?? 1;
    const rings = this.engine.state.nodeRings[node.id] ?? 0;
    if (rings >= rungs) return 'owned';
    return 'available';
  }

  private renderTree(force = false): void {
    if (this.activeModal !== 'treeModal') return;
    const key = `${this.engine.structRev}`;
    if (!force && key === this.treeKey) {
      this.updateTreeDynamic();
      return;
    }
    this.treeKey = key;
    const gold = this.engine.state.gold;
    const links: string[] = [];
    const glowLinks: string[] = [];

    for (const node of TREE_NODES) {
      if (node.branch === 'root') continue;
      const to = this.nodePos(node);
      const tx = to.x + NODE_W / 2;
      const ty = to.y;
      const state = this.nodeState(node);
      for (const reqId of node.requires) {
        const req = TREE_NODE_BY_ID[reqId];
        if (!req) continue;
        const from = this.nodePos(req);
        const sx = from.x + NODE_W / 2;
        const sy = from.y + NODE_H;
        const d = reqId === 'root'
          ? `M ${sx} ${sy} C ${sx} ${sy + 28}, ${tx} ${ty - 26}, ${tx} ${ty}`
          : `M ${sx} ${sy} L ${tx} ${ty}`;
        links.push(`<path class="tree-link link-${state}" d="${d}"/>`);
        if (state === 'owned') glowLinks.push(`<path class="tree-link-glow" d="${d}"/>`);
      }
    }

    const headers = TREE_BRANCHES.map((b) => {
      const x = (BRANCH_X[b.id] ?? 8) + 6;
      return `<text class="tree-col-title" x="${x}" y="${ROW_Y0 - 16}" fill="${BRANCH_COLOR[b.id]}">${b.title.toUpperCase()}<tspan class="tree-col-note" dx="6">· ${b.note}</tspan></text>`;
    }).join('');

    const nodes = TREE_NODES.map((node) => {
      const pos = this.nodePos(node);
      const state = this.nodeState(node);
      const afford = state === 'available' && gold + 1e-6 >= this.engine.getNodeCost(node);
      const branchColor = BRANCH_COLOR[node.branch] ?? '#ffc83d';
      let meta: string;
      if (state === 'owned') {
        if (node.id === 'root') meta = `<span class="owned-mark">ОСНОВА</span>`;
        else if ((node.rungs ?? 1) > 1) meta = `<span class="owned-mark">МАКС</span>`;
        else meta = `<span class="owned-mark">КУПЛЕНО</span>`;
      } else if (state === 'available') {
        const rungs = node.rungs ?? 1;
        const rings = this.engine.state.nodeRings[node.id] ?? 0;
        if (rungs > 1) {
          meta = `<span class="rung-mark">Уровень ${rings + 1}/${rungs}</span> ${formatNumber(this.engine.getNodeCost(node))} золота`;
        } else {
          meta = `<span class="coin-dot"></span>${formatNumber(this.engine.getNodeCost(node))} золота`;
        }
      } else {
        meta = 'ЗАКРЫТО';
      }
      const left = (pos.x / TREE_W) * 100;
      const top = (pos.y / TREE_H) * 100;
      const w = (NODE_W / TREE_W) * 100;
      const h = (NODE_H / TREE_H) * 100;
      return `
        <button
          class="tree-node"
          type="button"
          data-node="${node.id}"
          data-state="${state}"
          data-afford="${afford ? 'true' : 'false'}"
          style="left:${left.toFixed(3)}%;top:${top.toFixed(3)}%;width:${w.toFixed(3)}%;height:${h.toFixed(3)}%;--branch:${branchColor}"
          aria-label="${node.name}: ${node.desc}${state === 'owned' ? (node.rungs && node.rungs > 1 ? ', максимальный уровень' : ', куплено') : state === 'available' ? (node.rungs && node.rungs > 1 ? `, уровень ${this.engine.state.nodeRings[node.id] + 1} из ${node.rungs}, цена ${this.engine.getNodeCost(node)} золота` : `, цена ${this.engine.getNodeCost(node)} золота`) : ', закрыто'}"
        >
          <span class="tree-ico"><canvas class="icon-canvas" data-icon="${node.icon}" aria-hidden="true"></canvas></span>
          <span class="tree-text">
            <span class="tree-name">${node.name}</span>
            <span class="tree-meta">${meta}</span>
          </span>
        </button>`;
    }).join('');

    this.treeCanvas.innerHTML = `
      <svg class="tree-svg" viewBox="0 0 ${TREE_W} ${TREE_H}" preserveAspectRatio="none" aria-hidden="true">
        ${glowLinks.join('')}
        ${links.join('')}
        ${headers}
      </svg>
      ${nodes}
    `;
    this.paintIcons(this.treeCanvas);
    this.treeScroll.scrollLeft = this.treeScrollLeft;
    this.treeScroll.scrollTop = this.treeScrollTop;
    this.updateTreeDynamic();
    if (this.treeHintMessage) this.treeHintEl.textContent = this.treeHintMessage;
    else if (this.treeHintNode) this.updateTreeHint();
    else this.resetTreeHint();
  }

  private updateTreeDynamic(): void {
    const gold = this.engine.state.gold;
    this.treeCanvas.querySelectorAll<HTMLElement>('.tree-node').forEach((btn) => {
      const node = btn.dataset.node ? TREE_NODE_BY_ID[btn.dataset.node] : undefined;
      if (!node) return;
      const state = this.nodeState(node);
      const cost = this.engine.getNodeCost(node);
      const afford = state === 'available' && gold + 1e-6 >= cost;
      btn.dataset.afford = afford ? 'true' : 'false';
      btn.dataset.state = state;
      btn.classList.toggle('tutorial-glow', this.engine.tutorialStep() === 1 && node.id === 'horde_1');
    });
    this.treeProgressEl.textContent = `Куплено ${this.engine.derived.nodesOwned} из ${NON_ROOT_NODE_COUNT} · золота: ${formatNumber(Math.floor(gold))}`;
  }

  private resetTreeHint(): void {
    this.treeHintEl.textContent = 'Нажмите на узел, чтобы узнать, что он даёт. Доступные и по карману узлы пульсируют.';
  }

  private updateTreeHint(): void {
    if (this.treeHintMessage) {
      this.treeHintEl.textContent = this.treeHintMessage;
      return;
    }
    if (!this.treeHintNode) {
      this.resetTreeHint();
      return;
    }
    const node = TREE_NODE_BY_ID[this.treeHintNode];
    if (!node) {
      this.resetTreeHint();
      return;
    }
    const state = this.nodeState(node);
    let tail: string;
    if (state === 'owned') tail = node.id === 'root' ? 'Уже с вами.' : 'Куплено.';
    else if (state === 'locked') {
      const missing = node.requires.find((r) => !this.engine.hasNode(r));
      tail = `Сначала купите «${missing ? TREE_NODE_BY_ID[missing]?.name ?? '—' : '—'}».`;
    } else {
      const cost = this.engine.getNodeCost(node);
      tail = `Цена: ${formatNumber(cost)} золота. ${this.engine.state.gold >= cost ? 'Можно покупать!' : 'Пока не хватает.'}`;
    }
    this.treeHintEl.textContent = `${node.name} — ${node.desc} ${tail}`;
  }

  private onTreeClick(event: MouseEvent): void {
    const btn = (event.target as HTMLElement).closest<HTMLElement>('.tree-node');
    if (!btn || !btn.dataset.node) return;
    const id = btn.dataset.node;
    const res = this.engine.buyNode(id);
    if (res.ok) {
      this.audio.node();
      this.treeHintNode = id;
      this.treeHintMessage = null;
      this.updateTreeHint();
    } else {
      this.audio.error();
      this.treeHintMessage = res.reason ?? 'Не получилось купить узел.';
      this.updateTreeHint();
      btn.classList.remove('shake');
      void btn.offsetWidth;
      btn.classList.add('shake');
    }
  }

  /* ───────────────────────────── icons ────────────────────────────────── */

  private paintIcons(root: ParentNode): void {
    root.querySelectorAll<HTMLCanvasElement>('canvas[data-icon]').forEach((canvas) => {
      const icon = canvas.dataset.icon as IconName | undefined;
      if (icon) drawIconCanvas(canvas, icon);
    });
  }
}
