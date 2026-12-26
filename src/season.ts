/** The Christmas lights and the snow: from 1 December to 6 January, on the visitor's own calendar. */
export function isChristmas(now = new Date()): boolean {
  const month = now.getMonth()
  return month === 11 || (month === 0 && now.getDate() <= 6)
}
