type Link = { label: string; href: string };
export type Project = { id: string; name: string; what: string; kind: string; wide?: boolean; shot?: boolean; icon?: boolean; links: Link[] };
const ios = (path: string): Link => ({ label: 'App Store', href: `https://apps.apple.com/${path}` });
const play = (id: string): Link => ({ label: 'Google Play', href: `https://play.google.com/store/apps/details?id=${id}` });
const site = (href: string): Link => ({ label: 'Website', href });

/** Every project becomes one gold frame in the evening sky. Images live in public/work/<id>.webp. */
export const projects: Project[] = [
  { id: 'zigo', name: 'Zigo Concierge', what: 'Verified boats, yachts and cars with drivers, booked in Lagos.', kind: 'Mobile app', shot: true, icon: true, links: [ios('ng/app/zigo-concierge/id6831396871'), site('https://www.zigo.ng')] },
  { id: 'zigo-partners', name: 'Zigo Partners', what: 'The other half of Zigo. Owners list a fleet, take paid bookings and check groups in.', kind: 'Mobile app', shot: true, icon: true, links: [ios('ng/app/zigo-partners/id6833544780'), play('com.zigo.zigo_partner'), site('https://partner.zigo.ng')] },
  { id: 'valura', name: 'Valura', what: 'A gaming centre you can book in under a minute. PS5, PC, VR and racing sims.', kind: 'Web platform', shot: true, wide: true, links: [site('https://vvalura.ng')] },
  { id: 'loveup', name: 'LoveUp', what: 'AI-powered matching for meaningful connections.', kind: 'Mobile app · AI', shot: true, icon: true, links: [ios('us/app/loveup-stroll-into-love/id6759354325'), play('com.getloveup.app'), site('https://www.loveup.app/')] },
  { id: 'vondr', name: 'Vondr', what: 'A campaign marketplace. Creators get paid, brands get real reach.', kind: 'Web platform', shot: true, wide: true, links: [site('https://usevondr.com')] },
  { id: 'blockroll', name: 'Blockroll', what: 'Banking for African freelancers.', kind: 'Mobile app · Finance', shot: true, icon: true, links: [ios('ng/app/blockroll/id6708225786'), play('com.blockroll.android')] },
  { id: 'carryon', name: 'CarryOn', what: 'Your development machine, from anywhere.', kind: 'Web, desktop & mobile', shot: true, wide: true, links: [site('https://www.carryon.run')] },
  { id: 'victus', name: 'Victus', what: 'A 66-day system for discipline and habits.', kind: 'Mobile app', shot: true, icon: true, links: [ios('ng/app/victus-discipline-habits/id6754204999')] },
  { id: 'meno', name: 'Méno', what: 'An AI-powered faith companion.', kind: 'Mobile app · AI', shot: true, icon: true, links: [ios('ng/app/m%C3%A9no-abide-in-faith/id6751745510'), play('com.abide.bible')] },
  { id: 'afrohalalpair', name: 'AfroHalalPair', what: 'Marriage matching for African Muslims in the diaspora.', kind: 'Mobile app', shot: true, icon: true, links: [ios('ca/app/afrohalalpair/id6757764473'), play('com.afrohalalpair.app')] },
  { id: 'unfold', name: 'Unfold', what: 'An AI companion for stress and wellness.', kind: 'Mobile app · AI', shot: true, icon: true, links: [ios('ng/app/unfold-journal-mood-tracker/id6743553743')] },
  { id: 'bebe', name: 'Bebe', what: 'Home-screen moments for couples.', kind: 'Mobile app', icon: true, links: [play('com.lyzadev.partnerlyza')] },
  { id: 'hafrik', name: 'Hafrik', what: 'Everyday life and community in China.', kind: 'Mobile app', icon: true, links: [play('com.hafriklite.app')] },
  { id: 'glint', name: 'Glint Engine', what: 'The 3D engine for Flutter.', kind: 'Developer tool', shot: true, wide: true, links: [site('https://glint.kiddobuild.dev')] },
  { id: 'kraite', name: 'KRAITE', what: 'A browser studio for AI video, UGC and ads.', kind: 'AI product', shot: true, wide: true, links: [] },
  { id: 'carry', name: 'Carry', what: 'A voice agent that briefs you on your day.', kind: 'AI agent', shot: true, links: [] },
  { id: 'buildar', name: 'Buildar', what: 'Describe a product and watch it take shape.', kind: 'AI product', shot: true, links: [] },
  { id: 'bookai', name: 'BookAI', what: 'Turns travel plans into flight options, in conversation.', kind: 'AI agent', shot: true, links: [] },
];
