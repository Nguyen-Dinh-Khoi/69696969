/* =========================================================
 * DỮ LIỆU MẪU & HÀM HỖ TRỢ DÙNG CHUNG
 * ========================================================= */

const { useState, useMemo, useEffect, useRef } = React;
const h = React.createElement;

// Initial 7-day sample data for the progress chart (past days are locked)
const INITIAL_PROGRESS_DATA = [
  { id: 1, day: 'Day 1', nutrition: 65, training: 60, locked: true },
  { id: 2, day: 'Day 2', nutrition: 72, training: 68, locked: true },
  { id: 3, day: 'Day 3', nutrition: 70, training: 78, locked: true },
  { id: 4, day: 'Day 4', nutrition: 82, training: 80, locked: true },
  { id: 5, day: 'Day 5', nutrition: 88, training: 85, locked: true },
  { id: 6, day: 'Day 6', nutrition: 85, training: 92, locked: true },
  { id: 7, day: 'Day 7', nutrition: 94, training: 90, locked: true },
];

// Fitness focus descriptions by playing position
const POSITIONS = {
  Forward: 'Focuses on sprint acceleration, finishing, and upper-body strength in duels.',
  Midfielder: 'Focuses on cardiovascular endurance, agility, and balance.',
  Defender: 'Focuses on core strength, vertical jump, and 1v1 physical duels.',
  Goalkeeper: 'Focuses on quick reflexes, explosive leap, and wrist-shoulder stability.',
};

// Lấy 2 chữ cái đầu của tên để hiển thị trong avatar
function getInitials(name) {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
