import type { UniverseId } from './data/characters';

export type Gravity = 'none' | 'down' | 'up' | 'left' | 'right' | 'centerH' | 'centerV';
export type Shape =
  | 'rect'
  | 'diamond'
  | 'ring'
  | 'cross'
  | 'hourglass'
  | 'holes'
  | 'twin'
  | 'stairs'
  | 'frame'
  | 'wings'
  | 'pyramid'
  | 'arch'
  | 'spiral'
  | 'curtain';

export interface Level {
  id: number;
  zh: string;
  en: string;
  blurb: string;
  cols: number;
  rows: number;
  types: number;
  pool: UniverseId[] | 'all';
  theme: UniverseId;
  spp: number; // 每一对牌的秒数预算
  gravity: Gravity;
  shape: Shape;
  walls: boolean;
  veil: boolean;
  drift: number; // 0 = 关闭
  blackout: number; // 0 = 关闭
  whisper: number; // 红房间低语：每隔 N 秒免费提示一对牌，0 = 关闭
  hints: number;
  shuffles: number;
  coffee: number;
}

type Opt = Partial<Pick<Level, 'walls' | 'veil' | 'drift' | 'blackout' | 'whisper' | 'hints' | 'shuffles' | 'coffee'>>;

const L = (
  id: number,
  zh: string,
  en: string,
  blurb: string,
  cols: number,
  rows: number,
  types: number,
  pool: UniverseId[] | 'all',
  theme: UniverseId,
  spp: number,
  gravity: Gravity,
  shape: Shape,
  o: Opt = {},
): Level => ({
  id,
  zh,
  en,
  blurb,
  cols,
  rows,
  types,
  pool,
  theme,
  spp,
  gravity,
  shape,
  walls: !!o.walls,
  veil: !!o.veil,
  drift: o.drift ?? 0,
  blackout: o.blackout ?? 0,
  whisper: o.whisper ?? 0,
  hints: o.hints ?? 3,
  shuffles: o.shuffles ?? 2,
  coffee: o.coffee ?? 1,
});

export interface Chapter {
  id: number;
  title: string;
  subtitle: string;
  firstLevel: number;
  lastLevel: number;
  focus: string;
}

/** 五幕式主线结构：每十关组成一段，可读出机制与作品主题逐步扩张。 */
export const CHAPTER_MASTERY_STARS = 24;

export const CHAPTERS: Chapter[] = [
  { id: 1, title: '第一幕 · 小镇的裂缝', subtitle: 'THE TOWN', firstLevel: 1, lastLevel: 10, focus: '基础连线、初遇重力与红幕' },
  { id: 2, title: '第二幕 · 红幕之后', subtitle: 'BEHIND THE CURTAIN', firstLevel: 11, lastLevel: 20, focus: '多种机制开始交错' },
  { id: 3, title: '第三幕 · 梦境之外', subtitle: 'BEYOND THE DREAM', firstLevel: 21, lastLevel: 30, focus: '高密度棋盘与完整机制组合' },
  { id: 4, title: '第四幕 · 另一条公路', subtitle: 'THE OTHER ROAD', firstLevel: 31, lastLevel: 40, focus: '跨作品角色与旧机制变奏' },
  { id: 5, title: '第五幕 · 形状的回声', subtitle: 'SHAPES IN THE LODGE', firstLevel: 41, lastLevel: 50, focus: '双翼、回旋、金字塔与拱门' },
  { id: 6, title: '第六幕 · 二十五年后', subtitle: 'AFTER TWENTY-FIVE YEARS', firstLevel: 51, lastLevel: 60, focus: '红房间的低语、幕帘棋盘与终局组合' },
];

export const LEVELS: Level[] = [
  L(1, '双峰镇的清晨', 'Good Morning, Twin Peaks', '热身：两张相同的面孔，最多拐两个弯就能相连。', 6, 4, 6, ['tp'], 'tp', 11, 'none', 'rect', { hints: 5, shuffles: 3, coffee: 2 }),
  L(2, '猫头鹰洞穴', 'The Owls Are Not What They Seem', '更多面孔，更多线索。', 8, 5, 10, ['tp'], 'tp', 9.5, 'none', 'rect', { hints: 4, shuffles: 3, coffee: 2 }),
  L(3, '红房间', 'The Red Room', '消除之后，其余的牌会向下坠落。', 8, 6, 12, ['tp'], 'tp', 9, 'down', 'rect', { hints: 4 }),
  L(4, '蓝丝绒', 'Blue Velvet', '菱形舞台，边缘的牌先露面。', 9, 7, 12, ['bv', 'tp'], 'bv', 8.5, 'none', 'diamond'),
  L(5, '公路尽头', 'Lost Highway', '黄线延伸向黑暗，牌向左滑去。', 10, 6, 14, ['lh', 'eh'], 'lh', 8, 'left', 'rect'),
  L(6, '沉默俱乐部', 'Club Silencio', '中央是一片虚空——也是你的捷径。', 10, 7, 14, ['md'], 'md', 7.8, 'none', 'ring'),
  L(7, '天堂里一切都好', 'In Heaven, Everything Is Fine', '牌向上漂浮，像蒸汽一样。', 10, 6, 15, ['eh', 'em'], 'eh', 7.4, 'up', 'rect'),
  L(8, '松林迷雾', 'Fog Over the Pines', '被红幕遮住的牌，要等四周空出来才会现身。', 10, 6, 14, ['tp'], 'tp', 7.4, 'none', 'rect', { veil: true }),
  L(9, '我心狂野', 'Wild at Heart', '十字形的公路，左右两侧向中央合拢。', 11, 7, 16, ['wh', 'lh', 'bv'], 'wh', 7, 'centerH', 'cross'),
  L(10, '象人', 'The Elephant Man', '立柱挡住了去路，牌向下坠落。', 10, 7, 18, ['em', 'eh', 'ss'], 'em', 6.8, 'down', 'rect', { walls: true }),
  L(11, '沙丘', 'Dune', '沙漏形的星球，上下两半向中线合拢。', 11, 7, 20, ['du'], 'du', 6.4, 'centerV', 'hourglass'),
  L(12, '停电', 'Power Failure', '灯会突然熄灭一阵——记住牌的位置。', 10, 6, 15, ['ss', 'tp', 'bv'], 'ss', 7.4, 'none', 'rect', { blackout: 20 }),
  L(13, '分身', 'Doppelgänger', '每隔一会儿，两张牌就会偷偷换位。', 10, 7, 18, ['tp'], 'tp', 6.8, 'none', 'rect', { drift: 24 }),
  L(14, '内陆帝国', 'Inland Empire', '窗洞般的棋盘，牌向右堆叠。', 11, 7, 20, ['ie', 'md'], 'ie', 6.4, 'right', 'holes'),
  L(15, '穆赫兰道', 'Mulholland Drive', '迷雾与坠落交织：记住你看到过什么。', 12, 7, 22, ['md', 'bv'], 'md', 6.1, 'down', 'rect', { veil: true }),
  L(16, '黑暗之屋', 'The Black Lodge', '一分为二的世界，牌向中央合拢，又被悄悄调换。', 12, 7, 22, ['tp'], 'tp', 6, 'centerH', 'twin', { drift: 22 }),
  L(17, '与火同行', 'Fire Walk With Me', '立柱林立，牌向左奔去。', 12, 8, 24, ['tp', 'bv', 'wh'], 'wh', 5.7, 'left', 'rect', { walls: true }),
  L(18, '工业交响曲', 'Industrial Symphony No. 1', '灯在熄灭，牌在下落，工厂不会停。', 12, 8, 24, ['eh', 'lh', 'em'], 'eh', 5.5, 'down', 'frame', { blackout: 17 }),
  L(19, '第八章', 'Part Eight', '迷雾、合拢与立柱，来自另一个时代。', 12, 8, 26, 'all', 'tp', 5.3, 'centerV', 'rect', { veil: true, walls: true }),
  L(20, '红幕之后', 'Behind the Curtain', '阶梯状的棋盘，向上漂浮，闪烁与换位交替出现。', 13, 8, 28, 'all', 'md', 5.1, 'up', 'stairs', { drift: 20, blackout: 24 }),
  L(21, '朱迪', 'Judy', '迷雾、立柱与向中央聚拢。', 13, 8, 28, 'all', 'bv', 5, 'centerH', 'rect', { veil: true, walls: true, hints: 2 }),
  L(22, '梦中之梦', 'Dream Within a Dream', '换位与停电同时发生。', 14, 8, 30, 'all', 'ie', 4.8, 'down', 'holes', { drift: 18, blackout: 20, hints: 2 }),
  L(23, '无尽的循环', 'The Great Circle', '所有的机制，轮番登场。', 14, 8, 32, 'all', 'du', 4.6, 'left', 'diamond', { veil: true, walls: true, drift: 18, hints: 2 }),
  L(24, '现在是什么年份？', 'What Year Is This?', '终极考验：一切规则同时生效。', 14, 8, 34, 'all', 'tp', 4.3, 'centerV', 'rect', { veil: true, walls: true, drift: 15, blackout: 18, hints: 2, shuffles: 2, coffee: 1 }),
  // ---- 追加关卡（第 25 关起，不改动已有关卡 ID，保证老存档进度不错位）----
  L(25, '蓝色的回声', 'Echoes in Blue', '菱形的舞台：红幕遮住的牌，会随着中线向内合拢而现身。', 11, 7, 16, ['bv', 'md', 'lh'], 'bv', 5.2, 'centerV', 'diamond', { veil: true, hints: 3, shuffles: 2, coffee: 1 }),
  L(26, '午夜之后', 'After Midnight', '窗洞与立柱之间，灯会在牌落下的途中熄灭。', 13, 8, 24, 'all', 'md', 4.8, 'left', 'holes', { walls: true, blackout: 22, hints: 3, shuffles: 2, coffee: 1 }),
  L(27, '最后一杯好咖啡', 'One More Good Cup of Coffee', '边框之内，一切规则同时生效，但咖啡还能再续一杯。', 14, 8, 30, 'all', 'tp', 4.2, 'up', 'frame', { veil: true, drift: 16, blackout: 20, hints: 2, shuffles: 2, coffee: 2 }),
  // ---- 后日谈（第 28 关起，同样只追加，不改动已有关卡）----
  L(28, '兔子', 'Rabbits', '阶梯状的客厅：牌向右滑落，红幕后的牌等待现身，偶尔互换位置。', 12, 7, 18, ['ie', 'md', 'lh'], 'ie', 4.4, 'right', 'stairs', { veil: true, drift: 20 }),
  L(29, '字母表', 'The Alphabet', '一双孪生的岛：牌向下落，立柱之间，混入了一张来自别处的面孔。', 13, 8, 18, ['eh', 'du', 'ss', 'em'], 'eh', 4.3, 'down', 'twin', { walls: true }),
  L(30, '祖母', 'The Grandmother', '终章：菱形的夜空，所有机制都还在，只是咖啡管够。', 14, 8, 34, 'all', 'tp', 4.1, 'up', 'diamond', { veil: true, walls: true, blackout: 16, drift: 16, hints: 2, shuffles: 2, coffee: 2 }),
  // ---- 第三辑（第 31 关起）：沿着「双峰」之外的作品线继续延展，仍然只追加 ----
  L(31, '蓝钥匙', 'The Blue Key', '一把钥匙换一个梦：窗洞里的牌向右滑动，红幕遮住最里层。', 12, 7, 20, ['md', 'bv'], 'md', 5.0, 'right', 'holes', { veil: true }),
  L(32, '吉迪主星', 'Giedi Prime', '沙丘的宫殿：牌从四周向中央合拢，立柱像卫兵一样站定。', 12, 7, 20, ['du'], 'du', 5.0, 'centerH', 'rect', { walls: true }),
  L(33, '加油站之夜', 'The Gas Station', '夜班：灯忽明忽暗，牌缓缓向下。', 12, 7, 18, ['lh', 'wh', 'ss'], 'lh', 5.0, 'down', 'rect', { blackout: 24 }),
  L(34, '斯诺夸尔米', 'Snoqualmie', '公路与瀑布：上下两半向中线合拢，偶尔有人换位。', 13, 8, 24, ['ss', 'tp'], 'ss', 4.7, 'centerV', 'frame', { drift: 22 }),
  L(35, '兔子洞', 'Down the Rabbit Hole', '阶梯向下，一切都在坠落，红幕后的脸等着被找出来。', 13, 8, 24, ['ie', 'eh'], 'ie', 4.7, 'down', 'stairs', { veil: true }),
  L(36, '黛安的客厅', 'Diane’s Apartment', '两个人共用一张脸：孪生的岛，左右各一半。', 13, 8, 20, ['md', 'ie', 'bv'], 'bv', 5.2, 'none', 'twin'),
  L(37, '沙尘暴', 'The Sandstorm', '沙丘深处：牌向左滑，风把位置吹散。', 13, 8, 26, ['du', 'em'], 'du', 4.6, 'left', 'diamond', { drift: 20 }),
  L(38, '象人归来', 'The Elephant Man Returns', '旧时代的剧院：立柱、暗场与缓慢的坠落。', 13, 8, 22, ['em', 'eh', 'ss'], 'em', 4.9, 'down', 'rect', { walls: true, blackout: 20 }),
  L(39, '红幕之前', 'Before the Curtain', '全明星阵容：几乎所有的规则都登场，但没有一项会同时出现。', 14, 8, 32, 'all', 'wh', 4.3, 'centerH', 'hourglass', { veil: true, drift: 18 }),
  L(40, '第 430 号房间', 'Room 430', '最后一间房：灯会灭，牌会换位，咖啡只剩最后一杯。', 14, 8, 36, 'all', 'tp', 4.0, 'centerV', 'frame', { veil: true, walls: true, drift: 16, blackout: 18, hints: 2, shuffles: 2, coffee: 1 }),
  // ---- 第四辑（第 41 关起）：新增四种棋盘形状（双翼 / 金字塔 / 拱门 / 回旋），仍然只追加 ----
  L(41, '双翼', 'Twin Wings', '一对翅膀向两侧展开：牌从左右向中线合拢。', 13, 8, 20, ['bv', 'md', 'tp'], 'bv', 4.9, 'centerH', 'wings', { hints: 3, shuffles: 2, coffee: 1 }),
  L(42, '回旋', 'The Spiral', '回旋的长廊：牌向左滑动，红幕遮住内圈。', 12, 7, 18, ['md', 'ie', 'lh'], 'md', 4.8, 'left', 'spiral', { veil: true }),
  L(43, '金字塔', 'The Pyramid', '金字塔的阶梯：牌向下坠落，偶尔有人换位。', 12, 8, 22, ['du', 'em', 'ss'], 'du', 4.7, 'down', 'pyramid', { drift: 22 }),
  L(44, '拱门', 'The Arch', '拱门之下：灯会熄灭，牌向中线聚拢。', 12, 8, 20, ['em', 'eh', 'wh'], 'eh', 4.7, 'centerV', 'arch', { blackout: 22 }),
  L(45, '两盏灯之间', 'Between Two Lights', '双翼张开，红幕与停电轮番上阵。', 13, 8, 23, 'all', 'ie', 4.5, 'centerH', 'wings', { veil: true, blackout: 20 }),
  L(46, '回旋走廊', 'The Corridor', '回旋的走廊里，红幕后的面孔悄悄换位。', 12, 7, 22, 'all', 'wh', 4.4, 'none', 'spiral', { veil: true, drift: 20, hints: 2 }),
  L(47, '金字塔之下', 'Beneath the Pyramid', '金字塔内部：牌上下合拢，灯偶尔熄灭。', 12, 7, 20, ['du', 'wh', 'md'], 'du', 4.5, 'centerV', 'pyramid', { blackout: 20 }),
  L(48, '拱门之夜', 'Night of the Arch', '三张面孔藏在拱门里：红幕、换位与下坠。', 11, 7, 18, ['em', 'eh', 'ie', 'ss'], 'em', 4.7, 'down', 'arch', { veil: true, drift: 22 }),
  L(49, '双翼收拢', 'Folding Wings', '双翼向中线收拢，牌会偷偷换位。', 14, 8, 26, 'all', 'lh', 4.3, 'centerV', 'wings', { drift: 18, hints: 2 }),
  L(50, '最后的螺旋', 'The Last Spiral', '终章：回旋、红幕、停电、换位与向上漂浮，咖啡只剩最后一杯。', 14, 8, 33, 'all', 'tp', 4.0, 'up', 'spiral', { veil: true, drift: 16, blackout: 18, hints: 2, shuffles: 2, coffee: 1 }),
  // ---- 第五辑（第 51 关起）：第六幕「二十五年后」，新机制「红房间低语」+ 新形状「幕帘」，仍然只追加 ----
  L(51, '25 年后', 'After Twenty-Five Years', '二十五年过去了，红幕仍会低声说话——每隔一会儿，它会告诉你一对牌。', 12, 7, 18, ['tp'], 'tp', 5.0, 'none', 'curtain', { whisper: 14, hints: 3, shuffles: 2, coffee: 1 }),
  L(52, '绿手套', 'Green Glove', '绿手套握紧了拳头：牌向下坠落，红幕后的脸等着被低语唤出。', 12, 7, 20, ['tp', 'md', 'bv'], 'tp', 4.8, 'down', 'rect', { whisper: 16, veil: true }),
  L(53, '道吉的午后', "Dougie's Afternoon", '孪生的岛向中线靠拢，偶尔有人与你换位——听红房间的低语。', 13, 7, 20, ['tp', 'md'], 'tp', 4.7, 'centerH', 'twin', { whisper: 15, drift: 22 }),
  L(54, '核爆之梦', 'The Atomic Dream', '回字形的虚空，灯会熄灭；低语穿过黑暗而来。', 13, 8, 24, 'all', 'tp', 4.6, 'none', 'ring', { whisper: 14, blackout: 22 }),
  L(55, '玻璃盒', 'The Glass Box', '玻璃盒的四壁就是边框：牌向右堆叠，立柱是焊死的钢筋。', 13, 8, 24, ['tp', 'md', 'lh'], 'tp', 4.5, 'right', 'frame', { whisper: 16, walls: true }),
  L(56, '杰弗里斯的门', "Jeffries' Door", '拱门就是那扇门：上下合拢，灯忽明忽暗，低语在蒸汽里。', 12, 8, 24, ['tp', 'bv', 'wh'], 'tp', 4.4, 'centerV', 'arch', { whisper: 15, blackout: 20 }),
  L(57, '电线杆与商店', 'The Pole and the Store', '十字形的电线杆：牌向下坠，灯会灭，位置也会被换掉。', 13, 8, 24, ['tp', 'wh', 'lh'], 'tp', 4.3, 'down', 'cross', { whisper: 15, drift: 18, blackout: 18 }),
  L(58, '无声窗帘杆', 'Silent Drape Runners', '幕帘形的跑道：牌向上漂浮，红幕遮住内里，立柱钉在墙上。', 13, 8, 24, ['tp', 'ss', 'em'], 'tp', 4.2, 'up', 'curtain', { whisper: 14, veil: true, walls: true }),
  L(59, '公路屋安可', 'The Roadhouse Encore', '双翼是舞台的幕布：向中线收拢，换位与低语交替登场。', 14, 8, 26, 'all', 'md', 4.1, 'centerH', 'wings', { whisper: 15, drift: 18 }),
  L(60, '我们都在梦里', 'We Are All in a Dream', '终局：幕帘落下，所有规则同时生效——但红房间会一直低语到最后一对。', 14, 8, 30, 'all', 'tp', 3.9, 'centerV', 'curtain', { whisper: 13, veil: true, walls: true, drift: 16, blackout: 18, hints: 2, shuffles: 2, coffee: 2 }),
];
