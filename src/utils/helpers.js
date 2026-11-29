export const tone = (tag) => ({ Urgent: 'red', 'In Progress': 'blue', 'Part Time': 'blue', Open: 'green', 'Full Time': 'green',
  Verified: 'green', Sell: 'orange', Rent: 'orange', Reported: 'orange', Camp: 'blue', Event: 'blue' }[tag] || 'gray');
export const isStaff = (u) => !!u && ['admin', 'moderator'].includes(u.role);
export const uid = (p = 'x') => p + Math.random().toString(36).slice(2, 8);
