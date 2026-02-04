// 遊具マスターデータ（47種類）

export interface EquipmentType {
  id: string
  name: string
  category: string
  icon: string
}

export const equipmentCategories = [
  { id: 'swing', name: '揺動系' },
  { id: 'slide', name: '滑降系' },
  { id: 'climb', name: '懸垂・登攀系' },
  { id: 'rotate', name: '回転系' },
  { id: 'balance', name: 'バランス系' },
  { id: 'complex', name: '複合遊具' },
  { id: 'other', name: 'その他' },
] as const

export const equipmentMaster: EquipmentType[] = [
  // 揺動系
  { id: 'swing_standard', name: 'ブランコ（標準型）', category: 'swing', icon: '🎠' },
  { id: 'swing_box', name: 'ブランコ（箱型）', category: 'swing', icon: '🎠' },
  { id: 'swing_tire', name: 'ブランコ（タイヤ型）', category: 'swing', icon: '🎠' },
  { id: 'swing_basket', name: 'ブランコ（バスケット型）', category: 'swing', icon: '🎠' },
  { id: 'seesaw_standard', name: 'シーソー（標準型）', category: 'swing', icon: '⚖️' },
  { id: 'seesaw_spring', name: 'シーソー（スプリング型）', category: 'swing', icon: '⚖️' },
  { id: 'spring_animal', name: 'スプリング遊具（動物型）', category: 'swing', icon: '🐴' },
  { id: 'spring_vehicle', name: 'スプリング遊具（乗り物型）', category: 'swing', icon: '🚗' },
  { id: 'spring_other', name: 'スプリング遊具（その他）', category: 'swing', icon: '🎠' },

  // 滑降系
  { id: 'slide_straight', name: '滑り台（直線型）', category: 'slide', icon: '🛝' },
  { id: 'slide_wave', name: '滑り台（ウェーブ型）', category: 'slide', icon: '🛝' },
  { id: 'slide_spiral', name: '滑り台（らせん型）', category: 'slide', icon: '🛝' },
  { id: 'slide_tube', name: '滑り台（チューブ型）', category: 'slide', icon: '🛝' },
  { id: 'slide_roller', name: 'ローラー滑り台', category: 'slide', icon: '🛝' },
  { id: 'slide_wide', name: 'ワイド滑り台', category: 'slide', icon: '🛝' },

  // 懸垂・登攀系
  { id: 'horizontal_bar', name: '鉄棒', category: 'climb', icon: '🤸' },
  { id: 'uneven_bars', name: '雲梯（うんてい）', category: 'climb', icon: '🤸' },
  { id: 'climbing_frame', name: 'ジャングルジム', category: 'climb', icon: '🧗' },
  { id: 'climbing_wall', name: 'クライミングウォール', category: 'climb', icon: '🧗' },
  { id: 'climbing_net', name: 'ネット遊具', category: 'climb', icon: '🕸️' },
  { id: 'climbing_rope', name: 'ロープ遊具', category: 'climb', icon: '🪢' },
  { id: 'climbing_ladder', name: 'はしご遊具', category: 'climb', icon: '🪜' },
  { id: 'climbing_pole', name: '登り棒', category: 'climb', icon: '🪵' },
  { id: 'hanging_rings', name: '吊り輪', category: 'climb', icon: '⭕' },

  // 回転系
  { id: 'merry_go_round', name: '回転ジャングルジム', category: 'rotate', icon: '🎡' },
  { id: 'rotating_platform', name: '回転遊具（円盤型）', category: 'rotate', icon: '🎡' },
  { id: 'rotating_globe', name: '地球儀型回転遊具', category: 'rotate', icon: '🌍' },
  { id: 'rotating_cup', name: 'カップ型回転遊具', category: 'rotate', icon: '☕' },

  // バランス系
  { id: 'balance_beam', name: '平均台', category: 'balance', icon: '➖' },
  { id: 'stepping_stones', name: '飛び石', category: 'balance', icon: '🪨' },
  { id: 'log_walk', name: '丸太渡り', category: 'balance', icon: '🪵' },
  { id: 'suspension_bridge', name: '吊り橋', category: 'balance', icon: '🌉' },
  { id: 'wobble_board', name: 'バランスボード', category: 'balance', icon: '⚖️' },

  // 複合遊具
  { id: 'complex_small', name: '複合遊具（小型）', category: 'complex', icon: '🏰' },
  { id: 'complex_medium', name: '複合遊具（中型）', category: 'complex', icon: '🏰' },
  { id: 'complex_large', name: '複合遊具（大型）', category: 'complex', icon: '🏰' },
  { id: 'complex_wooden', name: '木製複合遊具', category: 'complex', icon: '🏡' },
  { id: 'complex_tower', name: 'タワー型複合遊具', category: 'complex', icon: '🗼' },

  // その他
  { id: 'sandbox', name: '砂場', category: 'other', icon: '🏖️' },
  { id: 'bench', name: 'ベンチ', category: 'other', icon: '🪑' },
  { id: 'fence', name: '柵・フェンス', category: 'other', icon: '🚧' },
  { id: 'shelter', name: '東屋・パーゴラ', category: 'other', icon: '🏠' },
  { id: 'water_play', name: '水遊び場', category: 'other', icon: '💧' },
  { id: 'health_equipment', name: '健康遊具', category: 'other', icon: '💪' },
  { id: 'signboard', name: '案内板・標識', category: 'other', icon: '🪧' },
  { id: 'trash_bin', name: 'ゴミ箱', category: 'other', icon: '🗑️' },
  { id: 'other_equipment', name: 'その他遊具', category: 'other', icon: '🎪' },
]

// カテゴリで遊具をグループ化
export function getEquipmentByCategory() {
  const grouped: Record<string, EquipmentType[]> = {}

  for (const cat of equipmentCategories) {
    grouped[cat.id] = equipmentMaster.filter(eq => eq.category === cat.id)
  }

  return grouped
}

// 遊具IDから遊具情報を取得
export function getEquipmentById(id: string): EquipmentType | undefined {
  return equipmentMaster.find(eq => eq.id === id)
}
