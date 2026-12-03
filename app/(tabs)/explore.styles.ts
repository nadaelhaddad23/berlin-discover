import { StyleSheet } from 'react-native';
import type { DARK } from '@/hooks/use-theme';

type Colors = typeof DARK;

export function makeFavStyles(c: Colors) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.bg },
    scroll: { flex: 1 },
    content: { paddingBottom: 50 },
    header: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 20 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    headerLabel: { fontSize: 10, fontWeight: '800', color: c.accent, letterSpacing: 3 },
    title: { fontSize: 32, fontWeight: '800', color: c.txt, letterSpacing: -1, marginTop: 2 },
    subtitle: { fontSize: 13, color: c.muted, marginTop: 6 },
    userEmail: { fontSize: 11, color: c.muted, marginTop: 2 },
    signOutBtn: { backgroundColor: c.surface, borderRadius: 50, paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: '#EF444433' },
    signOutTxt: { fontSize: 11, fontWeight: '700', color: '#EF4444' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadTxt: { color: c.muted, fontSize: 14 },
    empty: { margin: 20, padding: 40, backgroundColor: c.surface, borderRadius: 20, alignItems: 'center', borderWidth: 1, borderColor: c.border },
    emptyIcon: { fontSize: 44, marginBottom: 12 },
    emptyTitle: { fontSize: 17, fontWeight: '700', color: c.txt, marginBottom: 6 },
    emptyText: { fontSize: 13, color: c.muted, textAlign: 'center', lineHeight: 20 },
    card: { marginHorizontal: 20, marginBottom: 16, backgroundColor: c.card, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: c.border },
    imgWrap: { position: 'relative' },
    cardImg: { width: '100%', height: 200, backgroundColor: c.surface },
    imgGrad: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 100, backgroundColor: 'rgba(0,0,0,0.6)' },
    removeFav: { position: 'absolute', top: 12, right: 12, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 50, width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
    imgBottom: { position: 'absolute', bottom: 14, left: 16, right: 16 },
    cardName: { fontSize: 18, fontWeight: '800', color: '#fff', letterSpacing: -0.4 },
    cardLoc: { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
    cardBody: { padding: 16 },
    cardHours: { fontSize: 12, color: c.muted, marginBottom: 10 },
    badge: { backgroundColor: c.surface, borderRadius: 50, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: c.border },
    badgeTxt: { fontSize: 11, color: c.txt, fontWeight: '500' },
    actions: { flexDirection: 'row', gap: 10 },
    dirBtn: { backgroundColor: c.accent, borderRadius: 12, paddingVertical: 12, flex: 1, alignItems: 'center' },
    dirTxt: { color: c.accentText, fontSize: 13, fontWeight: '800' },
    webBtn: { backgroundColor: c.surface, borderRadius: 12, paddingVertical: 12, flex: 1, alignItems: 'center', borderWidth: 1, borderColor: c.border },
    webTxt: { color: c.txt, fontSize: 13, fontWeight: '600' },
  });
}
