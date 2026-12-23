import type { SceneKind } from '../art/scenes';

export type UniverseId = 'tp' | 'md' | 'bv' | 'wh' | 'lh' | 'eh' | 'em' | 'du' | 'ss' | 'ie';

export interface Universe {
  id: UniverseId;
  zh: string;
  en: string;
  color: string;
  glow: string;
}

export const UNIVERSES: Universe[] = [
  { id: 'tp', zh: '双峰', en: 'Twin Peaks', color: '#c8283a', glow: '#ff5a5a' },
  { id: 'md', zh: '穆赫兰道', en: 'Mulholland Dr.', color: '#d03a9a', glow: '#40d8e0' },
  { id: 'bv', zh: '蓝丝绒', en: 'Blue Velvet', color: '#3a5ee0', glow: '#8ab0ff' },
  { id: 'wh', zh: '我心狂野', en: 'Wild at Heart', color: '#f08a1c', glow: '#ffc84a' },
  { id: 'lh', zh: '妖夜慌踪', en: 'Lost Highway', color: '#e0a82e', glow: '#fff0a0' },
  { id: 'eh', zh: '橡皮头', en: 'Eraserhead', color: '#b4b4b4', glow: '#ffffff' },
  { id: 'em', zh: '象人', en: 'The Elephant Man', color: '#b89a6a', glow: '#ffe0a0' },
  { id: 'du', zh: '沙丘', en: 'Dune', color: '#d8a04a', glow: '#7ab0ff' },
  { id: 'ss', zh: '史崔特先生的故事', en: 'The Straight Story', color: '#7da83a', glow: '#d8f08a' },
  { id: 'ie', zh: '内陆帝国', en: 'Inland Empire', color: '#bcb83a', glow: '#c08aff' },
];

export const UNI: Record<UniverseId, Universe> = Object.fromEntries(UNIVERSES.map((u) => [u.id, u])) as Record<
  UniverseId,
  Universe
>;

export interface Character {
  id: string;
  zh: string;
  en: string;
  u: UniverseId;
  work: string;
  scene: SceneKind;
  line: string;
}

const C = (
  id: string,
  zh: string,
  en: string,
  u: UniverseId,
  work: string,
  scene: SceneKind,
  line: string,
): Character => ({ id, zh, en, u, work, scene, line });

export const CHARACTERS: Character[] = [
  // 双峰
  C('cooper', '戴尔·库珀', 'Dale Cooper', 'tp', '双峰 / 双峰：回归', 'woods', '把世界当成一桩需要用直觉与咖啡侦破的案子。他的眼神总朝向看不见的地方。'),
  C('laura', '劳拉·帕尔默', 'Laura Palmer', 'tp', '双峰 / 与火同行', 'woods', '一切故事的起点，被塑料包裹的蓝色嘴唇。小镇的完美表面就此裂开。'),
  C('bob', '鲍勃', 'Killer BOB', 'tp', '双峰', 'lodge', '披着牛仔夹克的恶灵，笑声里带着火柴的味道。'),
  C('mfap', '来自异地的人', 'The Man From Another Place', 'tp', '双峰', 'lodge', '红色的小个子，倒着说话，舞步在时间上留下残影。'),
  C('loglady', '木头女士', 'The Log Lady', 'tp', '双峰', 'woods', '怀里抱着的原木记录着林中的一切。她从不开玩笑，除非是木头在开玩笑。'),
  C('audrey', '奥黛丽·霍恩', 'Audrey Horne', 'tp', '双峰', 'roadhouse', '只要唱片转起来，她就会跳舞。会用舌头给樱桃梗打结的危险少女。'),
  C('giant', '巨人', 'The Giant', 'tp', '双峰 / 双峰：回归', 'lodge', '来自更高之处的低语者，手里的金色光球里装着旧时代的电影。'),
  C('mike', '独臂人', 'Mike / The One-Armed Man', 'tp', '双峰', 'woods', '失去的手臂上刻着誓言，他曾是恶灵的同伙，如今只想赎罪。'),
  C('nadine', '娜蒂·赫尔利', 'Nadine Hurley', 'tp', '双峰', 'woods', '用眼罩遮住一只眼睛，全部热情都投给了"无声窗帘杆"。'),
  C('jacoby', '雅各比医生', 'Dr. Jacoby / Dr. Amp', 'tp', '双峰 / 双峰：回归', 'roadhouse', '红蓝镜片后的心理医生，后来变成了镀金铲子的福音传道者。'),
  C('mrc', 'C 先生', 'Mr. C', 'tp', '双峰：回归', 'lodge', '库珀的黑色倒影，眼里没有光，嘴角只有礼貌的残忍。'),
  C('dougie', '道吉·琼斯', 'Dougie Jones', 'tp', '双峰：回归', 'mulholland', '空白的西装里装着一个沉睡的灵魂，在赌场里意外交了好运。'),
  C('gordon', '戈登·科尔', 'Gordon Cole', 'tp', '双峰 / 双峰：回归', 'industrial', '耳背的FBI局长，用最大音量说出最深奥的话。'),
  C('diane', '戴安', 'Diane', 'tp', '双峰：回归', 'mulholland', '被反复提起的名字终于现身——她的磁带、她的冷笑、她的另一个自己。'),
  C('woodsman', '伐木工', 'The Woodsman', 'tp', '双峰：回归', 'industrial', '被烟灰涂黑的脸，收音机里念着一首能让人昏睡的诗。'),
  C('sarah', '莎拉·帕尔默', 'Sarah Palmer', 'tp', '双峰：回归', 'woods', '一位母亲的悲伤。当脸被剥开时，里面是深不见底的黑夜。'),
  C('jeffries', '菲利普·杰弗里斯', 'Phillip Jeffries', 'tp', '双峰 / 双峰：回归', 'lodge', '消失多年的探员，后来以一把冒着蒸汽的水壶的形态继续发言。'),
  C('experiment', '实验体', 'The Experiment', 'tp', '双峰：回归', 'lodge', '纽约玻璃盒与核爆虚空中的苍白无眼实体，口中吐出包裹着鲍勃的黑烟与光球。'),
  C('truman', '杜鲁门警长', 'Sheriff Harry S. Truman', 'tp', '双峰', 'woods', '宽厚而稳重的警长，是小镇里最让人安心的那枚星徽。'),
  C('josie', '乔西·帕卡德', 'Josie Packard', 'tp', '双峰', 'woods', '在抽屉拉手里睁开眼睛的女人，木头记住了她的泪水。'),
  C('owl', '猫头鹰', 'The Owl', 'tp', '双峰', 'woods', '"猫头鹰不是它们看上去的那样。"洞穴壁画上的同心圆正在注视你。'),
  C('wally', '韦利·布兰多', 'Wally Brando', 'tp', '双峰：回归', 'roadhouse', '把《飞车党》穿在身上的青年，说话像在自己的电影里。'),
  C('naido', '奈朵', 'Naido', 'tp', '双峰：回归', 'lodge', '眼睛被皮肤封住的向导，却比任何人都更清楚下一扇门。'),
  C('leland', '利兰·帕尔默', 'Leland Palmer', 'tp', '双峰', 'roadhouse', '一夜白头的父亲，镜子里有另一张他不敢直视的脸。'),
  // 穆赫兰道
  C('betty', '贝蒂·埃尔姆斯', 'Betty Elms', 'md', '穆赫兰道', 'mulholland', '带着梦想抵达好莱坞的金发女孩，梦越亮，阴影越深。'),
  C('rita', '丽塔', 'Rita / Camilla', 'md', '穆赫兰道', 'mulholland', '在车祸之后失去名字，只剩下一个蓝色的盒子和一把钥匙。'),
  C('dianeS', '戴安·塞尔温', 'Diane Selwyn', 'md', '穆赫兰道', 'mulholland', '梦的另一面，疲惫的现实里只有一把左轮枪与一张蓝色桌子。'),
  C('cowboy', '牛仔', 'The Cowboy', 'md', '穆赫兰道', 'desert', '总是只说两句话的神秘人，帽檐下的侧脸在暗处停留。'),
  C('rebekah', '沉默俱乐部歌手', 'Club Silencio Singer', 'md', '穆赫兰道', 'velvet', '"没有乐队，一切都是录音。"她倒下了，歌声却没有停。'),
  C('bum', '餐厅背后的男人', 'The Man Behind Winkie\'s', 'md', '穆赫兰道', 'sepia', '梦里最恐怖的东西，其实只是墙角后面的一张脸。'),
  C('roque', '罗克先生', 'Mr. Roque', 'md', '穆赫兰道', 'mulholland', '坐在轮椅上操控好莱坞的苍白老人，隔着玻璃发号施令。'),
  C('adam', '亚当·凯舍', 'Adam Kesher', 'md', '穆赫兰道', 'mulholland', '被系统一再夺走控制权的导演，墨镜与场记板是他仅剩的盔甲。'),
  C('oldcouple', '梦里的老夫妇', 'The Old Couple', 'md', '穆赫兰道', 'mulholland', '飞机落地时微笑着的老人，最后从门缝下钻了出来。'),
  // 蓝丝绒
  C('jeffrey', '杰弗里·博蒙特', 'Jeffrey Beaumont', 'bv', '蓝丝绒', 'velvet', '在草丛里捡到一只耳朵的少年，他透过衣橱的百叶窗偷看了成年人的世界。'),
  C('dorothy', '桃乐丝·瓦伦斯', 'Dorothy Vallens', 'bv', '蓝丝绒', 'velvet', '在红灯下唱着《蓝丝绒》的歌女，蓝色的丝绒是她的伤口。'),
  C('frank', '弗兰克·布思', 'Frank Booth', 'bv', '蓝丝绒', 'velvet', '吸着气罐、喊着"妈妈"的暴徒，面罩下是一团失控的暴烈。'),
  C('sandy', '桑迪·威廉姆斯', 'Sandy Williams', 'bv', '蓝丝绒', 'field', '梦里白衣的光，她讲述了世界上知更鸟回来的那一天。'),
  C('ben', '本', 'Ben', 'bv', '蓝丝绒', 'velvet', '用工作灯当话筒假唱的绅士，粉底下的眼神温柔得令人发寒。'),
  C('yellowman', '黄衣人', 'The Yellow Man', 'bv', '蓝丝绒', 'velvet', '明明已经中了枪，却仍直直站在客厅里的黄色西装。'),
  // 我心狂野
  C('sailor', '水手·瑞普利', 'Sailor Ripley', 'wh', '我心狂野', 'desert', '"这件蛇皮夹克代表我的个性，也代表我对自由的信仰。"'),
  C('lula', '露拉·福琼', 'Lula Fortune', 'wh', '我心狂野', 'desert', '把爱情当成公路的女孩，卷发里藏着火与香烟的味道。'),
  C('bobbyperu', '鲍比·佩鲁', 'Bobby Peru', 'wh', '我心狂野', 'desert', '丝袜遮面的抢匪，烂牙笑出了整个沙漠的恶意。'),
  C('marietta', '玛丽埃塔·福琼', 'Marietta Fortune', 'wh', '我心狂野', 'desert', '把整张脸涂满口红的母亲，妒忌与爱在红色里混作一团。'),
  C('witch', '邪恶女巫', 'The Wicked Witch', 'wh', '我心狂野', 'desert', '扫帚划过晚霞，从《绿野仙踪》借来的恶意在公路上追着情侣。'),
  // 妖夜慌踪
  C('fred', '弗雷德·麦迪逊', 'Fred Madison', 'lh', '妖夜慌踪', 'hwy', '吹着萨克斯的丈夫，在录像带里被拆成了两个人。'),
  C('renee', '蕾妮 / 爱丽丝', 'Renee / Alice', 'lh', '妖夜慌踪', 'hwy', '一半黑发、一半金发的女人，是欲望与谎言的同一个版本。'),
  C('mystery', '神秘人', 'The Mystery Man', 'lh', '妖夜慌踪', 'hwy', '"我现在就在你家。"他用笑容与电话同时出现在两个地点。'),
  C('pete', '皮特·戴顿', 'Pete Dayton', 'lh', '妖夜慌踪', 'hwy', '凭空从牢房里出现的年轻机修工，把黑暗修到了公路上。'),
  C('eddy', '艾迪先生', 'Mr. Eddy / Dick Laurent', 'lh', '妖夜慌踪', 'hwy', '嫌你车开得慢，就会在后视镜里把你吃掉的男人。'),
  // 橡皮头
  C('henry', '亨利·斯潘塞', 'Henry Spencer', 'eh', '橡皮头', 'industrial', '一头冲天头发、拎着包裹的男人，工业世界里最孤单的度假者。'),
  C('baby', '婴儿', 'The Baby', 'eh', '橡皮头', 'industrial', '裹着绷带的细长生物，夜里的啼哭是整个房子的背景音。'),
  C('ladyrad', '暖气片里的女人', 'The Lady in the Radiator', 'eh', '橡皮头', 'industrial', '鼓着脸颊在暖气里唱歌，说"在天堂里一切都很好"。'),
  C('planetman', '星球上的人', 'The Man in the Planet', 'eh', '橡皮头', 'industrial', '在开裂的星球窗边拉动操纵杆，决定了这一切的运转。'),
  C('maryx', '玛丽·X', 'Mary X', 'eh', '橡皮头', 'industrial', '一头爆炸状的卷发，是整场家宴里所有焦虑的避雷针。'),
  // 象人
  C('merrick', '约翰·梅里克', 'John Merrick', 'em', '象人', 'sepia', '"我不是大象，我是人。"他在帽兜里拼着一座纸质的教堂。'),
  C('treves', '特雷弗斯医生', 'Dr. Frederick Treves', 'em', '象人', 'sepia', '一边愧疚、一边善良的医生，礼帽下的目光总在自责。'),
  C('bytes', '拜茨', 'Bytes', 'em', '象人', 'sepia', '喝着酒、拿着手杖的守夜人，把别人的痛苦当作门票。'),
  // 沙丘
  C('paul', '保罗·厄崔迪', 'Paul Atreides', 'du', '沙丘', 'dune', '"沉睡者必须醒来。"整片蓝色的眼睛，注视着沙漠与未来。'),
  C('baron', '哈肯能男爵', 'Baron Harkonnen', 'du', '沙丘', 'giedi', '浑身是脓疮的漂浮者，把残忍当作美食。'),
  C('feyd', '菲得·劳萨', 'Feyd-Rautha', 'du', '沙丘', 'giedi', '金属与刀刃之间的年轻继承者，笑容里没有一点温度。'),
  C('jessica', '杰西卡夫人', 'Lady Jessica', 'du', '沙丘', 'dune', '修女会的"声音"，从她唇间涌出的同心圆能改变命运。'),
  C('navigator', '公会领航员', 'The Guild Navigator', 'du', '沙丘', 'dune', '浸在香料气体里的胎儿般生物，靠折叠空间航行。'),
  C('mohiam', '莫希雅姆', 'Reverend Mother Mohiam', 'du', '沙丘', 'dune', '"把手伸进盒子。"高姆刺的针尖抵在你的颈间。'),
  C('sandworm', '沙虫', 'Shai-Hulud', 'du', '沙丘', 'dune', '沙漠真正的主人，同心圆的嘴里有无数闪光的牙。'),
  // 史崔特
  C('alvin', '阿尔文·史崔特', 'Alvin Straight', 'ss', '史崔特先生的故事', 'field', '骑着割草机穿过整个中西部，只为去看一眼自己的兄弟。'),
  C('rose', '罗丝', 'Rose Straight', 'ss', '史崔特先生的故事', 'field', '说话慢吞吞、做鸟屋的女儿，沉默里有最诚实的爱。'),
  // 内陆帝国
  C('nikki', '妮基·格蕾丝', 'Nikki Grace / Susan Blue', 'ie', '内陆帝国', 'empire', '角色吞噬演员，两张脸在片场与梦之间叠印。'),
  C('lostgirl', '迷失的女孩', 'The Lost Girl', 'ie', '内陆帝国', 'empire', '在旅馆里哭着看电视的女孩，电视里是一家戴着兔耳的人。'),
  C('phantom', '幻影', 'The Phantom', 'ie', '内陆帝国', 'empire', '嘴里亮着灯泡的男人，红光里是一张怎么也捉不住的脸。'),
  C('rabbit', '兔子', 'The Rabbits', 'ie', '内陆帝国 / 兔子', 'empire', '穿西装的兔头一家，笑声罐头在每一句台词后响起。'),
];

export const CHAR_MAP: Record<string, Character> = Object.fromEntries(CHARACTERS.map((c) => [c.id, c]));
