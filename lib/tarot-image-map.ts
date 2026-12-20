/**
 * 타로 78장 카드 ID → 카드 이미지 경로 (단일 원본 / Single Source of Truth)
 *
 * 카드 ID 체계는 lib/tarot.ts 의 tarotCardsRecord 와 1:1 로 맞춘다.
 *   0-21   Major Arcana  (광대 ~ 세계)
 *   22-35  Cups          (컵 에이스 ~ 컵 왕)
 *   36-49  Swords        (소드 에이스 ~ 소드 왕)
 *   50-63  Wands         (막대 에이스 ~ 막대 왕)
 *   64-77  Pentacles     (펜타클 에이스 ~ 펜타클 왕)
 *
 * 모든 경로는 `public/tarot/` 에 실제 존재하는 파일이며, 카드 이름과 그림이
 * 78장 모두 1:1 로 일치하도록 전수 검수한 결과만 담는다.
 * (2026-12-20: 기존 맵에서 소드 7~왕·펜타클 12장이 다른 카드 그림을 가리키던 문제를
 *  수정하면서, 누락돼 있던 19장(소드 7·9·10·시종·기사·여왕·왕, 펜타클 에이스·2·4·5·6·8·9·10·시종·기사·여왕·왕)을
 *  같은 화풍으로 보충했다.)
 *
 * 카드 이미지를 바꾸거나 추가할 때는 이 파일만 고치면 된다.
 * (기존 변형 이미지 27-cups-six.jpg, 25-swords-four.jpg, 26-wands-five.jpg, 30-wands-nine.jpg,
 *  31-cups-ten.jpg, 37-cups-2.jpg 는 같은 카드의 대체 그림으로 public/tarot 에 남아 있다.)
 */
export const TAROT_CARD_IMAGE_MAP: Readonly<Record<number, string>> = {
  // ── Major Arcana (0-21) ──────────────────────────────────────────────
  0: '/tarot/00-fool.jpg', // 광대 The Fool
  1: '/tarot/01-magician.jpg', // 마술사 The Magician
  2: '/tarot/02-priestess.jpg', // 여사제 The High Priestess
  3: '/tarot/03-empress.jpg', // 여황제 The Empress
  4: '/tarot/04-emperor.jpg', // 황제 The Emperor
  5: '/tarot/05-hierophant.jpg', // 교황 The Hierophant
  6: '/tarot/06-lovers.jpg', // 연인들 The Lovers
  7: '/tarot/07-chariot.jpg', // 전차 The Chariot
  8: '/tarot/08-strength.jpg', // 힘 Strength
  9: '/tarot/09-hermit.jpg', // 은둔자 The Hermit
  10: '/tarot/10-wheel.jpg', // 운명의 수레바퀴 Wheel of Fortune
  11: '/tarot/11-justice.jpg', // 정의 Justice
  12: '/tarot/12-hanged.jpg', // 교수 The Hanged Man
  13: '/tarot/13-death.jpg', // 죽음 Death
  14: '/tarot/14-temperance.jpg', // 절제 Temperance
  15: '/tarot/15-devil.jpg', // 악마 The Devil
  16: '/tarot/16-tower.jpg', // 탑 The Tower
  17: '/tarot/17-star.jpg', // 별 The Star
  18: '/tarot/18-moon.jpg', // 달 The Moon
  19: '/tarot/19-sun.jpg', // 태양 The Sun
  20: '/tarot/20-judgement.jpg', // 심판 Judgement
  21: '/tarot/21-world.jpg', // 세계 The World

  // ── Cups (22-35) ─────────────────────────────────────────────────────
  22: '/tarot/36-cups-ace.jpg', // 컵 에이스 Ace of Cups
  23: '/tarot/23-cups-two.jpg', // 컵 2 Two of Cups
  24: '/tarot/38-cups-3.jpg', // 컵 3 Three of Cups
  25: '/tarot/39-cups-4.jpg', // 컵 4 Four of Cups
  26: '/tarot/40-cups-5.jpg', // 컵 5 Five of Cups
  27: '/tarot/41-cups-6.jpg', // 컵 6 Six of Cups
  28: '/tarot/42-cups-7.jpg', // 컵 7 Seven of Cups
  29: '/tarot/43-cups-8.jpg', // 컵 8 Eight of Cups
  30: '/tarot/44-cups-9.jpg', // 컵 9 Nine of Cups
  31: '/tarot/45-cups-10.jpg', // 컵 10 Ten of Cups
  32: '/tarot/46-cups-page.jpg', // 컵 시종 Page of Cups
  33: '/tarot/47-cups-knight.jpg', // 컵 기사 Knight of Cups
  34: '/tarot/48-cups-queen.jpg', // 컵 여왕 Queen of Cups
  35: '/tarot/49-cups-king.jpg', // 컵 왕 King of Cups

  // ── Swords (36-49) ───────────────────────────────────────────────────
  36: '/tarot/50-swords-ace.jpg', // 소드 에이스 Ace of Swords
  37: '/tarot/51-swords-2.jpg', // 소드 2 Two of Swords
  38: '/tarot/52-swords-3.jpg', // 소드 3 Three of Swords
  39: '/tarot/53-swords-4.jpg', // 소드 4 Four of Swords
  40: '/tarot/54-swords-5.jpg', // 소드 5 Five of Swords
  41: '/tarot/55-swords-6.jpg', // 소드 6 Six of Swords
  42: '/tarot/swords-7.jpg', // 소드 7 Seven of Swords
  43: '/tarot/29-swords-eight.jpg', // 소드 8 Eight of Swords
  44: '/tarot/swords-9.jpg', // 소드 9 Nine of Swords
  45: '/tarot/swords-10.jpg', // 소드 10 Ten of Swords
  46: '/tarot/swords-page.jpg', // 소드 시종 Page of Swords
  47: '/tarot/swords-knight.jpg', // 소드 기사 Knight of Swords
  48: '/tarot/swords-queen.jpg', // 소드 여왕 Queen of Swords
  49: '/tarot/swords-king.jpg', // 소드 왕 King of Swords

  // ── Wands (50-63) ────────────────────────────────────────────────────
  50: '/tarot/22-wands-ace.jpg', // 막대 에이스 Ace of Wands
  51: '/tarot/23-wands-2.jpg', // 막대 2 Two of Wands
  52: '/tarot/24-wands-3.jpg', // 막대 3 Three of Wands
  53: '/tarot/25-wands-4.jpg', // 막대 4 Four of Wands
  54: '/tarot/26-wands-5.jpg', // 막대 5 Five of Wands
  55: '/tarot/27-wands-6.jpg', // 막대 6 Six of Wands
  56: '/tarot/28-wands-7.jpg', // 막대 7 Seven of Wands
  57: '/tarot/29-wands-8.jpg', // 막대 8 Eight of Wands
  58: '/tarot/30-wands-9.jpg', // 막대 9 Nine of Wands
  59: '/tarot/31-wands-10.jpg', // 막대 10 Ten of Wands
  60: '/tarot/32-wands-page.jpg', // 막대 시종 Page of Wands
  61: '/tarot/33-wands-knight.jpg', // 막대 기사 Knight of Wands
  62: '/tarot/34-wands-queen.jpg', // 막대 여왕 Queen of Wands
  63: '/tarot/35-wands-king.jpg', // 막대 왕 King of Wands

  // ── Pentacles (64-77) ────────────────────────────────────────────────
  64: '/tarot/pentacles-ace.jpg', // 펜타클 에이스 Ace of Pentacles
  65: '/tarot/pentacles-2.jpg', // 펜타클 2 Two of Pentacles
  66: '/tarot/24-pentacles-three.jpg', // 펜타클 3 Three of Pentacles
  67: '/tarot/pentacles-4.jpg', // 펜타클 4 Four of Pentacles
  68: '/tarot/pentacles-5.jpg', // 펜타클 5 Five of Pentacles
  69: '/tarot/pentacles-6.jpg', // 펜타클 6 Six of Pentacles
  70: '/tarot/28-pentacles-seven.jpg', // 펜타클 7 Seven of Pentacles
  71: '/tarot/pentacles-8.jpg', // 펜타클 8 Eight of Pentacles
  72: '/tarot/pentacles-9.jpg', // 펜타클 9 Nine of Pentacles
  73: '/tarot/pentacles-10.jpg', // 펜타클 10 Ten of Pentacles
  74: '/tarot/pentacles-page.jpg', // 펜타클 시종 Page of Pentacles
  75: '/tarot/pentacles-knight.jpg', // 펜타클 기사 Knight of Pentacles
  76: '/tarot/pentacles-queen.jpg', // 펜타클 여왕 Queen of Pentacles
  77: '/tarot/pentacles-king.jpg', // 펜타클 왕 King of Pentacles
}

export const TAROT_CARD_BACK_IMAGE = '/tarot/card-back.jpg'

/** 카드 ID로 카드 앞면 이미지 경로를 돌려준다. 알 수 없는 ID는 카드 뒷면으로 폴백한다. */
export function getTarotCardImagePath(cardId: number): string {
  return TAROT_CARD_IMAGE_MAP[cardId] ?? TAROT_CARD_BACK_IMAGE
}
