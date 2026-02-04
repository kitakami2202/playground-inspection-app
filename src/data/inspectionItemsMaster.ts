// 点検項目マスターデータ

export interface InspectionItemMaster {
  id: string
  category: string
  name: string
  description: string
}

export interface InspectionCategory {
  id: string
  name: string
}

// 点検カテゴリ
export const inspectionCategories: InspectionCategory[] = [
  { id: 'foundation', name: '基礎・支柱' },
  { id: 'joint', name: '接合部・固定部' },
  { id: 'structure', name: '本体・構造' },
  { id: 'seat', name: '座面・着座部' },
  { id: 'handrail', name: '手すり・握り棒' },
  { id: 'surface', name: '塗装・表面処理' },
  { id: 'moving', name: '可動部' },
  { id: 'ground', name: '設置面・周辺' },
  { id: 'safety', name: '安全領域' },
]

// 共通点検項目（全遊具共通）
const commonItems: InspectionItemMaster[] = [
  // 基礎・支柱
  { id: 'foundation_crack', category: 'foundation', name: '基礎のひび割れ', description: '基礎コンクリートのひび割れ、欠損の有無を確認' },
  { id: 'foundation_exposure', category: 'foundation', name: '基礎の露出', description: '基礎が地表に露出していないか確認' },
  { id: 'foundation_settlement', category: 'foundation', name: '基礎の沈下', description: '基礎の沈下・傾きの有無を確認' },
  { id: 'post_rust', category: 'foundation', name: '支柱の腐食・錆', description: '支柱の腐食・錆の有無と程度を確認' },
  { id: 'post_deformation', category: 'foundation', name: '支柱の変形', description: '支柱の曲がり・変形の有無を確認' },
  { id: 'post_crack', category: 'foundation', name: '支柱のひび割れ', description: '支柱のひび割れ・亀裂の有無を確認' },
  { id: 'post_ground', category: 'foundation', name: '支柱根元の状態', description: '支柱根元の腐食・劣化を確認' },

  // 接合部・固定部
  { id: 'joint_looseness', category: 'joint', name: '接合部の緩み', description: 'ボルト・ナットの緩みを確認' },
  { id: 'joint_rust', category: 'joint', name: '接合部の腐食', description: '接合部の錆・腐食を確認' },
  { id: 'joint_crack', category: 'joint', name: '溶接部の亀裂', description: '溶接部の亀裂・破断を確認' },
  { id: 'bolt_missing', category: 'joint', name: 'ボルトの欠落', description: 'ボルト・ナットの欠落を確認' },
  { id: 'bolt_protrusion', category: 'joint', name: 'ボルトの突出', description: 'ボルトの過度な突出を確認' },
  { id: 'cap_missing', category: 'joint', name: 'キャップの欠落', description: '保護キャップの欠落を確認' },

  // 塗装・表面処理
  { id: 'paint_peeling', category: 'surface', name: '塗装の剥離', description: '塗装の剥離・浮きを確認' },
  { id: 'paint_fading', category: 'surface', name: '塗装の退色', description: '塗装の色褪せ・退色を確認' },
  { id: 'surface_rust', category: 'surface', name: '表面の錆', description: '表面の錆・腐食を確認' },
  { id: 'surface_rough', category: 'surface', name: '表面の荒れ', description: '表面の傷・ささくれを確認' },
  { id: 'sharp_edge', category: 'surface', name: '鋭利な端部', description: '鋭利な端部・バリの有無を確認' },

  // 設置面・周辺
  { id: 'ground_condition', category: 'ground', name: '地面の状態', description: '地面の凹凸・水たまりを確認' },
  { id: 'ground_foreign', category: 'ground', name: '異物・障害物', description: '石・ガラス片等の危険物を確認' },
  { id: 'ground_drainage', category: 'ground', name: '排水状態', description: '水はけの状態を確認' },
  { id: 'rubber_mat', category: 'ground', name: '衝撃吸収材', description: 'ゴムマット等の状態を確認' },

  // 安全領域
  { id: 'safety_area', category: 'safety', name: '安全領域の確保', description: '周囲の安全領域が確保されているか確認' },
  { id: 'safety_fence', category: 'safety', name: '柵・囲いの状態', description: '安全柵の状態を確認' },
  { id: 'safety_sign', category: 'safety', name: '注意表示', description: '注意書き・年齢表示を確認' },
]

// 遊具別追加点検項目
const swingItems: InspectionItemMaster[] = [
  { id: 'swing_chain', category: 'structure', name: 'チェーンの状態', description: 'チェーンの摩耗・伸びを確認' },
  { id: 'swing_chain_link', category: 'structure', name: 'チェーン連結部', description: 'チェーン連結部の摩耗を確認' },
  { id: 'swing_hanger', category: 'structure', name: '吊り金具', description: '吊り金具の摩耗・変形を確認' },
  { id: 'swing_bearing', category: 'moving', name: '軸受けの状態', description: '軸受けの摩耗・異音を確認' },
  { id: 'swing_seat_crack', category: 'seat', name: '座板のひび割れ', description: '座板のひび割れ・破損を確認' },
  { id: 'swing_seat_deform', category: 'seat', name: '座板の変形', description: '座板の変形・曲がりを確認' },
  { id: 'swing_seat_attach', category: 'seat', name: '座板の取付', description: '座板とチェーンの取付状態を確認' },
  { id: 'swing_beam', category: 'structure', name: '横梁の状態', description: '横梁の腐食・変形を確認' },
]

const seesawItems: InspectionItemMaster[] = [
  { id: 'seesaw_pivot', category: 'moving', name: '支点の状態', description: '支点の摩耗・がたつきを確認' },
  { id: 'seesaw_stopper', category: 'structure', name: 'ストッパーの状態', description: 'ストッパーの劣化を確認' },
  { id: 'seesaw_board', category: 'structure', name: '板の状態', description: '板の割れ・腐食を確認' },
  { id: 'seesaw_handle', category: 'handrail', name: '握り部の状態', description: '握り部の摩耗・破損を確認' },
  { id: 'seesaw_seat', category: 'seat', name: '座部の状態', description: '座部の劣化を確認' },
  { id: 'seesaw_spring', category: 'moving', name: 'スプリングの状態', description: 'スプリングの劣化（スプリング型）' },
]

const springItems: InspectionItemMaster[] = [
  { id: 'spring_coil', category: 'moving', name: 'スプリングの状態', description: 'スプリングの劣化・破断を確認' },
  { id: 'spring_attach', category: 'joint', name: 'スプリング取付部', description: 'スプリング取付部の状態を確認' },
  { id: 'spring_body', category: 'structure', name: '本体の状態', description: '本体の割れ・破損を確認' },
  { id: 'spring_seat', category: 'seat', name: '座部の状態', description: '座部の状態を確認' },
  { id: 'spring_handle', category: 'handrail', name: '握り部の状態', description: '握り部の状態を確認' },
  { id: 'spring_foot', category: 'structure', name: '足掛けの状態', description: '足掛けの状態を確認' },
]

const slideItems: InspectionItemMaster[] = [
  { id: 'slide_surface', category: 'structure', name: '滑走面の状態', description: '滑走面の傷・凹凸を確認' },
  { id: 'slide_side', category: 'structure', name: '側板の状態', description: '側板の破損・変形を確認' },
  { id: 'slide_joint', category: 'joint', name: '滑走面継ぎ目', description: '滑走面継ぎ目の段差を確認' },
  { id: 'slide_start', category: 'structure', name: '出発部の状態', description: '出発部の安全性を確認' },
  { id: 'slide_landing', category: 'structure', name: '着地部の状態', description: '着地部の安全性を確認' },
  { id: 'slide_handrail', category: 'handrail', name: '手すりの状態', description: '手すりの破損・ぐらつきを確認' },
  { id: 'slide_ladder', category: 'structure', name: '昇降部の状態', description: '階段・はしごの状態を確認' },
  { id: 'slide_platform', category: 'structure', name: 'デッキの状態', description: 'デッキ部の状態を確認' },
  { id: 'slide_roller', category: 'moving', name: 'ローラーの状態', description: 'ローラーの回転・破損（ローラー滑り台）' },
]

const horizontalBarItems: InspectionItemMaster[] = [
  { id: 'hbar_bar', category: 'structure', name: 'バーの状態', description: 'バーの曲がり・摩耗を確認' },
  { id: 'hbar_grip', category: 'structure', name: '握り面の状態', description: '握り面の滑り・摩耗を確認' },
  { id: 'hbar_height', category: 'structure', name: '高さの適正', description: '高さ調整機能の状態を確認' },
]

const climbingItems: InspectionItemMaster[] = [
  { id: 'climb_frame', category: 'structure', name: 'フレームの状態', description: 'フレームの変形・破損を確認' },
  { id: 'climb_bar', category: 'structure', name: 'バーの状態', description: 'バーの曲がり・摩耗を確認' },
  { id: 'climb_net', category: 'structure', name: 'ネットの状態', description: 'ネットの破れ・緩みを確認' },
  { id: 'climb_rope', category: 'structure', name: 'ロープの状態', description: 'ロープの摩耗・ほつれを確認' },
  { id: 'climb_hold', category: 'structure', name: 'ホールドの状態', description: 'ホールドの緩み・破損を確認（クライミング）' },
  { id: 'climb_spacing', category: 'structure', name: '間隔の適正', description: 'バー間隔の適正を確認' },
]

const rotatingItems: InspectionItemMaster[] = [
  { id: 'rotate_bearing', category: 'moving', name: '回転軸の状態', description: '回転軸の摩耗・異音を確認' },
  { id: 'rotate_smooth', category: 'moving', name: '回転の滑らかさ', description: '回転の滑らかさを確認' },
  { id: 'rotate_speed', category: 'moving', name: '回転速度', description: '過度な回転速度を確認' },
  { id: 'rotate_handle', category: 'handrail', name: '握り部の状態', description: '握り部の状態を確認' },
  { id: 'rotate_platform', category: 'structure', name: '乗り面の状態', description: '乗り面の滑り止め状態を確認' },
]

const balanceItems: InspectionItemMaster[] = [
  { id: 'balance_surface', category: 'structure', name: '歩行面の状態', description: '歩行面の滑り・摩耗を確認' },
  { id: 'balance_stability', category: 'structure', name: '安定性', description: '全体の安定性を確認' },
  { id: 'balance_height', category: 'structure', name: '高さの適正', description: '高さの安全性を確認' },
  { id: 'balance_rope', category: 'structure', name: 'ロープの状態', description: 'ロープの状態（吊り橋等）' },
  { id: 'balance_handrail', category: 'handrail', name: '手すりの状態', description: '手すりの状態を確認' },
]

const complexItems: InspectionItemMaster[] = [
  { id: 'complex_platform', category: 'structure', name: 'デッキの状態', description: 'デッキ部の状態を確認' },
  { id: 'complex_panel', category: 'structure', name: 'パネルの状態', description: 'パネルの破損・緩みを確認' },
  { id: 'complex_roof', category: 'structure', name: '屋根の状態', description: '屋根の状態を確認' },
  { id: 'complex_tunnel', category: 'structure', name: 'トンネルの状態', description: 'トンネル部の状態を確認' },
  { id: 'complex_bridge', category: 'structure', name: '橋部の状態', description: '橋部の状態を確認' },
  { id: 'complex_ladder', category: 'structure', name: '昇降部の状態', description: '階段・はしごの状態を確認' },
  { id: 'complex_slide', category: 'structure', name: '滑り台部の状態', description: '滑り台部の状態を確認' },
  { id: 'complex_handrail', category: 'handrail', name: '手すりの状態', description: '手すりの連続性・高さを確認' },
  { id: 'complex_gap', category: 'safety', name: '隙間の確認', description: '危険な隙間の有無を確認' },
]

const sandboxItems: InspectionItemMaster[] = [
  { id: 'sandbox_frame', category: 'structure', name: '枠の状態', description: '枠の破損・腐食を確認' },
  { id: 'sandbox_edge', category: 'structure', name: '縁の状態', description: '縁の鋭利な部分を確認' },
  { id: 'sandbox_sand', category: 'ground', name: '砂の状態', description: '砂の汚染・異物を確認' },
  { id: 'sandbox_drain', category: 'ground', name: '排水の状態', description: '排水状態を確認' },
  { id: 'sandbox_cover', category: 'structure', name: 'カバーの状態', description: 'カバー（ある場合）の状態を確認' },
]

const benchItems: InspectionItemMaster[] = [
  { id: 'bench_seat', category: 'seat', name: '座面の状態', description: '座面の破損・劣化を確認' },
  { id: 'bench_back', category: 'structure', name: '背もたれの状態', description: '背もたれの状態を確認' },
  { id: 'bench_arm', category: 'structure', name: '肘掛けの状態', description: '肘掛けの状態を確認' },
  { id: 'bench_stability', category: 'structure', name: '安定性', description: 'ぐらつきの有無を確認' },
]

const fenceItems: InspectionItemMaster[] = [
  { id: 'fence_post', category: 'foundation', name: '支柱の状態', description: '支柱の傾き・腐食を確認' },
  { id: 'fence_panel', category: 'structure', name: 'パネルの状態', description: 'パネルの破損・変形を確認' },
  { id: 'fence_gate', category: 'moving', name: '門扉の状態', description: '門扉の開閉状態を確認' },
  { id: 'fence_lock', category: 'joint', name: '施錠の状態', description: '施錠装置の状態を確認' },
]

const healthEquipmentItems: InspectionItemMaster[] = [
  { id: 'health_moving', category: 'moving', name: '可動部の状態', description: '可動部の動作を確認' },
  { id: 'health_handle', category: 'handrail', name: '握り部の状態', description: '握り部の状態を確認' },
  { id: 'health_seat', category: 'seat', name: '座部の状態', description: '座部の状態を確認' },
  { id: 'health_instruction', category: 'safety', name: '使用説明', description: '使用説明表示の状態を確認' },
]

// 遊具タイプに対応する点検項目の定義
export const equipmentInspectionItems: Record<string, InspectionItemMaster[]> = {
  // 揺動系
  swing_standard: [...commonItems, ...swingItems],
  swing_box: [...commonItems, ...swingItems],
  swing_tire: [...commonItems, ...swingItems],
  swing_basket: [...commonItems, ...swingItems],
  seesaw_standard: [...commonItems, ...seesawItems],
  seesaw_spring: [...commonItems, ...seesawItems],
  spring_animal: [...commonItems, ...springItems],
  spring_vehicle: [...commonItems, ...springItems],
  spring_other: [...commonItems, ...springItems],

  // 滑降系
  slide_straight: [...commonItems, ...slideItems],
  slide_wave: [...commonItems, ...slideItems],
  slide_spiral: [...commonItems, ...slideItems],
  slide_tube: [...commonItems, ...slideItems],
  slide_roller: [...commonItems, ...slideItems],
  slide_wide: [...commonItems, ...slideItems],

  // 懸垂・登攀系
  horizontal_bar: [...commonItems, ...horizontalBarItems],
  uneven_bars: [...commonItems, ...climbingItems],
  climbing_frame: [...commonItems, ...climbingItems],
  climbing_wall: [...commonItems, ...climbingItems],
  climbing_net: [...commonItems, ...climbingItems],
  climbing_rope: [...commonItems, ...climbingItems],
  climbing_ladder: [...commonItems, ...climbingItems],
  climbing_pole: [...commonItems, ...climbingItems],
  hanging_rings: [...commonItems, ...climbingItems],

  // 回転系
  merry_go_round: [...commonItems, ...rotatingItems],
  rotating_platform: [...commonItems, ...rotatingItems],
  rotating_globe: [...commonItems, ...rotatingItems],
  rotating_cup: [...commonItems, ...rotatingItems],

  // バランス系
  balance_beam: [...commonItems, ...balanceItems],
  stepping_stones: [...commonItems, ...balanceItems],
  log_walk: [...commonItems, ...balanceItems],
  suspension_bridge: [...commonItems, ...balanceItems],
  wobble_board: [...commonItems, ...balanceItems],

  // 複合遊具
  complex_small: [...commonItems, ...complexItems],
  complex_medium: [...commonItems, ...complexItems],
  complex_large: [...commonItems, ...complexItems],
  complex_wooden: [...commonItems, ...complexItems],
  complex_tower: [...commonItems, ...complexItems],

  // その他
  sandbox: [...commonItems, ...sandboxItems],
  bench: [...commonItems, ...benchItems],
  fence: [...commonItems, ...fenceItems],
  shelter: [...commonItems],
  water_play: [...commonItems],
  health_equipment: [...commonItems, ...healthEquipmentItems],
  signboard: [...commonItems],
  trash_bin: [...commonItems],
  other_equipment: [...commonItems],
}

// 遊具の点検項目を取得
export function getInspectionItemsForEquipment(equipmentId: string): InspectionItemMaster[] {
  return equipmentInspectionItems[equipmentId] || commonItems
}

// 点検項目をカテゴリ別にグループ化
export function groupItemsByCategory(items: InspectionItemMaster[]): Record<string, InspectionItemMaster[]> {
  const grouped: Record<string, InspectionItemMaster[]> = {}

  for (const item of items) {
    if (!grouped[item.category]) {
      grouped[item.category] = []
    }
    grouped[item.category].push(item)
  }

  return grouped
}
